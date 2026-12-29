-- Direct consumer accounts (MY WORK) with admin approval and prepaid-only orders.
alter table public.profiles
  add column if not exists account_type text not null default 'shop' check (account_type in ('shop', 'consumer')),
  add column if not exists consumer_approved boolean not null default false;

alter table public.orders
  add column if not exists payment_ref text not null default '',
  add column if not exists order_source text not null default 'store' check (order_source in ('store', 'consumer'));

-- Replace the COD-only payment_method check constraint with ('cod', 'prepaid').
do $$
declare c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.orders'::regclass
      and contype = 'c'
      and pg_get_constraintdef(oid) ilike '%payment_method%'
  loop
    execute format('alter table public.orders drop constraint %I', c.conname);
  end loop;
end $$;

alter table public.orders
  add constraint orders_payment_method_check check (payment_method in ('cod', 'prepaid'));

-- Keep handle_new_user in sync; consumers always start unapproved.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_type text := case when new.raw_user_meta_data->>'account_type' = 'consumer' then 'consumer' else 'shop' end;
begin
  insert into public.profiles (
    id, email, name, phone, street, shop_name, shop_owner_name, licence_no_1, licence_no_2, gst_number, account_type, consumer_approved
  )
  values (
    new.id,
    coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data->>'name', ''), 100),
    left(coalesce(new.raw_user_meta_data->>'phone', ''), 30),
    left(coalesce(new.raw_user_meta_data->>'street', ''), 300),
    left(coalesce(new.raw_user_meta_data->>'shop_name', ''), 150),
    left(coalesce(new.raw_user_meta_data->>'shop_owner_name', ''), 100),
    left(coalesce(new.raw_user_meta_data->>'licence_no_1', ''), 80),
    left(coalesce(new.raw_user_meta_data->>'licence_no_2', ''), 80),
    left(coalesce(new.raw_user_meta_data->>'gst_number', ''), 20),
    v_type,
    false
  );
  return new;
end $$;

-- Enforce consumer approval & prepaid-only orders inside place_order.
create or replace function public.place_order(
  p_key uuid,
  p_items jsonb,
  p_promo text,
  p_user uuid,
  p_customer jsonb,
  p_expected int
) returns jsonb
language plpgsql set search_path = '' as $$
declare
  q jsonb;
  o public.orders;
  v_phone text := regexp_replace(coalesce(p_customer->>'phone', ''), '\D', '', 'g');
  v_account_type text := 'shop';
  v_approved boolean := true;
  v_payment_method text := case when p_customer->>'payment_method' = 'prepaid' then 'prepaid' else 'cod' end;
  v_payment_ref text := left(trim(coalesce(p_customer->>'payment_ref', '')), 100);
  v_order_source text := 'store';
begin
  perform pg_advisory_xact_lock(hashtextextended(right(v_phone, 10), 0));
  select * into o from public.orders where request_key = p_key;
  if o.id is not null then return jsonb_build_object('number', o.number, 'token', o.token); end if;

  if p_user is not null then
    select account_type, consumer_approved into v_account_type, v_approved
    from public.profiles where id = p_user;
    if v_account_type = 'consumer' then
      if not coalesce(v_approved, false) then
        return jsonb_build_object('error', 'Your consumer registration is pending admin approval. You can place orders once approved.');
      end if;
      if v_payment_method <> 'prepaid' then
        return jsonb_build_object('error', 'Cash on delivery is not available for Consumer Portal orders. Please use Prepaid payment.');
      end if;
      if length(v_payment_ref) < 4 then
        return jsonb_build_object('error', 'Enter your prepaid payment / UTR reference number.');
      end if;
      v_order_source := 'consumer';
    end if;
  end if;

  perform 1 from public.products where id in (select (i->>'id')::uuid from jsonb_array_elements(p_items) i) order by id for update;
  perform 1 from public.promo_codes where code = upper(trim(p_promo)) for update;
  q := public.price_order(p_items, p_promo, p_user, p_customer->>'phone');
  if not (q->>'ok')::boolean then return jsonb_build_object('error', 'Some items are no longer available in that quantity. Please check your cart.'); end if;
  if q->>'promoError' is not null then return jsonb_build_object('error', q->>'promoError'); end if;
  if (q->>'total')::int <> p_expected then return jsonb_build_object('error', 'Prices have changed since you opened this page. Please check the new total and try again.'); end if;

  insert into public.orders (
    number, request_key, user_id, payment_method, payment_ref, order_source,
    name, phone, phone_digits, email, street, city, note, subtotal, discount, shipping, total, promo_code
  )
  values (
    'KG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
    p_key,
    p_user,
    v_payment_method,
    v_payment_ref,
    v_order_source,
    p_customer->>'name',
    p_customer->>'phone',
    v_phone,
    coalesce(p_customer->>'email', ''),
    p_customer->>'street',
    p_customer->>'city',
    coalesce(p_customer->>'note', ''),
    (q->>'subtotal')::int,
    (q->>'discount')::int,
    (q->>'shipping')::int,
    (q->>'total')::int,
    q->>'promo'
  )
  returning * into o;

  insert into public.order_items (order_id, product_id, slug, name, image, price, quantity)
  select o.id, (l->>'id')::uuid, l->>'slug', l->>'name', l->>'image', (l->>'price')::int, (l->>'quantity')::int from jsonb_array_elements(q->'lines') l;
  update public.products p set stock = p.stock - (l->>'quantity')::int from jsonb_array_elements(q->'lines') l where p.id = (l->>'id')::uuid;
  update public.promo_codes set used = used + 1 where code = o.promo_code;
  insert into public.order_events (order_id, status) values (o.id, 'received');
  return jsonb_build_object('number', o.number, 'token', o.token);
end $$;

-- Include account_type and consumer_approved in admin_customers.
create or replace function public.admin_customers(p_search text, p_limit int, p_offset int) returns jsonb
language sql stable set search_path = '' as $$
  with found as (
    select p.*, count(*) over () total
    from public.profiles p
    where p_search = '' or position(
      lower(p_search) in lower(
        p.name || ' ' || p.email || ' ' || p.phone || ' ' ||
        p.shop_name || ' ' || p.shop_owner_name || ' ' ||
        p.licence_no_1 || ' ' || p.licence_no_2 || ' ' || p.gst_number || ' ' ||
        p.account_type
      )
    ) > 0
    order by p.created_at desc
    limit p_limit offset p_offset
  )
  select jsonb_build_object(
    'total', coalesce(max(total), 0),
    'rows', coalesce(
      jsonb_agg(
        jsonb_build_object(
          'id', f.id,
          'name', f.name,
          'email', f.email,
          'phone', f.phone,
          'street', f.street,
          'city', f.city,
          'shop_name', f.shop_name,
          'shop_owner_name', f.shop_owner_name,
          'licence_no_1', f.licence_no_1,
          'licence_no_2', f.licence_no_2,
          'gst_number', f.gst_number,
          'licence_photo', f.licence_photo,
          'shop_photo', f.shop_photo,
          'account_type', f.account_type,
          'consumer_approved', f.consumer_approved,
          'role', f.role,
          'created_at', f.created_at,
          'orders', o.n,
          'spent', o.spent
        )
        order by f.created_at desc
      ),
      '[]'
    )
  )
  from found f
  cross join lateral (
    select count(*) n, coalesce(sum(total), 0) spent
    from public.orders
    where user_id = f.id and status <> 'cancelled'
  ) o
$$;

revoke execute on function public.place_order(uuid, jsonb, text, uuid, jsonb, int) from public, anon, authenticated;
grant execute on function public.place_order(uuid, jsonb, text, uuid, jsonb, int) to service_role;
revoke execute on function public.admin_customers(text, int, int) from public, anon, authenticated;
grant execute on function public.admin_customers(text, int, int) to service_role;
