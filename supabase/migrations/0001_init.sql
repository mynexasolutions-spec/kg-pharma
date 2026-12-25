-- KG Pharma store. Money is integer cents throughout.
-- Every table is reached only from the Next.js server with the secret key:
-- row level security is on with no policies, so public keys can read nothing.

create table categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  tagline text not null default '',
  image jsonb,
  position int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  category_id uuid not null references categories on delete restrict,
  price int not null check (price > 0),
  was int,
  stock int not null default 0 check (stock >= 0),
  active boolean not null default true,
  flash boolean not null default false,
  tabs text[] not null default '{}',
  about text not null default '',
  size text not null default '',
  directions text not null default '',
  points text[] not null default '{}',
  images jsonb not null default '[]',
  -- Starts as sample data; replaced by the real average once a review is approved.
  rating_avg numeric(2,1) check (rating_avg between 1 and 5),
  rating_count int not null default 0,
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (was is null or was > price)
);
create index on products (category_id);

create table brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  image jsonb,
  position int not null default 0,
  active boolean not null default true
);

create table testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  name text not null,
  detail text not null default '',
  position int not null default 0,
  active boolean not null default true
);

create table faqs (
  id uuid primary key default gen_random_uuid(),
  topic text not null,
  question text not null,
  answer text not null,
  position int not null default 0,
  active boolean not null default true
);

create table pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  intro text not null default '',
  body text not null default '',
  image jsonb,
  position int not null default 0
);

create table settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null
);

create table promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code = upper(code) and code ~ '^[A-Z0-9_-]{3,30}$'),
  percent int not null check (percent between 1 and 100),
  first_order_only boolean not null default false,
  min_subtotal int not null default 0 check (min_subtotal >= 0),
  max_uses int check (max_uses > 0),
  used int not null default 0,
  expires_at timestamptz,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  name text not null default '',
  phone text not null default '',
  street text not null default '',
  city text not null default '',
  note text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- Cart and wishlist of signed-in customers, so they follow the account.
create table saved_carts (
  user_id uuid primary key references profiles on delete cascade,
  cart jsonb not null default '{}',
  wishlist jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  number text not null unique,
  token uuid not null unique default gen_random_uuid(),
  request_key uuid not null unique,
  user_id uuid references profiles on delete set null,
  status text not null default 'received' check (status in ('received', 'packed', 'shipped', 'delivered', 'cancelled')),
  payment_method text not null default 'cod' check (payment_method in ('cod')),
  paid boolean not null default false,
  name text not null,
  phone text not null,
  phone_digits text not null,
  email text not null default '',
  street text not null,
  city text not null,
  note text not null default '',
  subtotal int not null,
  discount int not null default 0,
  shipping int not null default 0,
  total int not null,
  promo_code text,
  created_at timestamptz not null default now()
);
create index on orders (created_at desc);
create index on orders (user_id);
create index on orders (phone_digits);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  product_id uuid references products on delete set null,
  slug text not null,
  name text not null,
  image text,
  price int not null,
  quantity int not null check (quantity > 0)
);
create index on order_items (order_id);
create index on order_items (product_id);

create table order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references orders on delete cascade,
  status text not null,
  created_at timestamptz not null default now()
);
create index on order_events (order_id);

create table product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products on delete cascade,
  user_id uuid not null references profiles on delete cascade,
  name text not null,
  rating int not null check (rating between 1 and 5),
  body text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  unique (product_id, user_id)
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  order_number text not null default '',
  body text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

-- New sign-ups get a profile. The role is never taken from user input.
create function handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, name, phone)
  values (new.id, coalesce(new.email, ''),
    left(coalesce(new.raw_user_meta_data->>'name', ''), 100),
    left(coalesce(new.raw_user_meta_data->>'phone', ''), 30));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create function touch_product() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger touch before update on products for each row execute function touch_product();

create function refresh_rating() returns trigger language plpgsql set search_path = '' as $$
declare pid uuid := coalesce(new.product_id, old.product_id);
begin
  update public.products p set rating_avg = r.average, rating_count = r.n
  from (select round(avg(rating), 1) average, count(*) n from public.product_reviews where product_id = pid and approved) r
  where p.id = pid and (r.n > 0 or p.rating_count > 0);
  return null;
end $$;
create trigger refresh_rating after insert or update or delete on product_reviews for each row execute function refresh_rating();

-- The one place totals are worked out. Used for the live cart and for placing orders.
create function price_order(p_items jsonb, p_promo text, p_user uuid, p_phone text) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  v_lines jsonb; v_subtotal int; v_ok boolean; v_discount int := 0; v_shipping int; v_promo public.promo_codes;
  v_promo_error text; v_free int; v_fee int; v_phone text := regexp_replace(coalesce(p_phone, ''), '\D', '', 'g');
begin
  with wanted as (
    select (i->>'id')::uuid id, least(sum((i->>'quantity')::int), 99)::int quantity
    from jsonb_array_elements(coalesce(p_items, '[]')) i where (i->>'quantity')::int > 0 group by 1
  ), lines as (
    select w.id, w.quantity, p.slug, p.name, p.price, p.images->0->>'url' image, least(p.stock, 99) available,
      p.id is not null and p.active and c.active and p.stock > 0 sellable
    from wanted w left join public.products p on p.id = w.id left join public.categories c on c.id = p.category_id
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'slug', slug, 'name', name, 'price', price, 'image', image,
      'quantity', quantity, 'available', case when sellable then available else 0 end) order by name), '[]'),
    coalesce(sum(price * quantity) filter (where sellable), 0)::int,
    coalesce(bool_and(sellable and quantity <= available), false)
  into v_lines, v_subtotal, v_ok from lines;

  if nullif(trim(p_promo), '') is not null then
    select * into v_promo from public.promo_codes where code = upper(trim(p_promo)) and active;
    if v_promo.id is null then v_promo_error := 'That code is not valid.';
    elsif v_promo.expires_at < now() then v_promo_error := 'That code has expired.';
    elsif v_promo.used >= v_promo.max_uses then v_promo_error := 'That code has been fully used.';
    elsif v_subtotal < v_promo.min_subtotal then
      v_promo_error := 'Spend at least $' || to_char(v_promo.min_subtotal / 100.0, 'FM999990.00') || ' to use this code.';
    elsif v_promo.first_order_only and exists (
      select 1 from public.orders o where o.status <> 'cancelled'
        and ((p_user is not null and o.user_id = p_user) or (length(v_phone) >= 7 and right(o.phone_digits, 10) = right(v_phone, 10)))
    ) then v_promo_error := 'That code is for first orders only.';
    else v_discount := round(v_subtotal * v_promo.percent / 100.0);
    end if;
  end if;

  select (data->>'free_over')::int, (data->>'shipping_fee')::int into v_free, v_fee from public.settings where id = 1;
  v_shipping := case when v_subtotal = 0 or v_subtotal > coalesce(v_free, 0) then 0 else coalesce(v_fee, 0) end;
  return jsonb_build_object('lines', v_lines, 'ok', v_ok, 'subtotal', v_subtotal, 'discount', v_discount, 'shipping', v_shipping,
    'total', v_subtotal - v_discount + v_shipping, 'freeOver', coalesce(v_free, 0),
    'promo', case when v_promo_error is null then v_promo.code end, 'promoPercent', case when v_promo_error is null then v_promo.percent end,
    'promoError', v_promo_error);
end $$;

-- Checks and writes an order in one transaction. Product rows are locked, so
-- two shoppers can never buy the same last item. The request key makes retries safe.
create function place_order(p_key uuid, p_items jsonb, p_promo text, p_user uuid, p_customer jsonb, p_expected int) returns jsonb
language plpgsql set search_path = '' as $$
declare q jsonb; o public.orders; v_phone text := regexp_replace(p_customer->>'phone', '\D', '', 'g');
begin
  perform pg_advisory_xact_lock(hashtextextended(right(v_phone, 10), 0));
  select * into o from public.orders where request_key = p_key;
  if o.id is not null then return jsonb_build_object('number', o.number, 'token', o.token); end if;

  perform 1 from public.products where id in (select (i->>'id')::uuid from jsonb_array_elements(p_items) i) order by id for update;
  perform 1 from public.promo_codes where code = upper(trim(p_promo)) for update;
  q := public.price_order(p_items, p_promo, p_user, p_customer->>'phone');
  if not (q->>'ok')::boolean then return jsonb_build_object('error', 'Some items are no longer available in that quantity. Please check your cart.'); end if;
  if q->>'promoError' is not null then return jsonb_build_object('error', q->>'promoError'); end if;
  if (q->>'total')::int <> p_expected then return jsonb_build_object('error', 'Prices have changed since you opened this page. Please check the new total and try again.'); end if;

  insert into public.orders (number, request_key, user_id, name, phone, phone_digits, email, street, city, note, subtotal, discount, shipping, total, promo_code)
  values ('KG-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)), p_key, p_user, p_customer->>'name', p_customer->>'phone', v_phone,
    coalesce(p_customer->>'email', ''), p_customer->>'street', p_customer->>'city', coalesce(p_customer->>'note', ''),
    (q->>'subtotal')::int, (q->>'discount')::int, (q->>'shipping')::int, (q->>'total')::int, q->>'promo')
  returning * into o;
  insert into public.order_items (order_id, product_id, slug, name, image, price, quantity)
  select o.id, (l->>'id')::uuid, l->>'slug', l->>'name', l->>'image', (l->>'price')::int, (l->>'quantity')::int from jsonb_array_elements(q->'lines') l;
  update public.products p set stock = p.stock - (l->>'quantity')::int from jsonb_array_elements(q->'lines') l where p.id = (l->>'id')::uuid;
  update public.promo_codes set used = used + 1 where code = o.promo_code;
  insert into public.order_events (order_id, status) values (o.id, 'received');
  return jsonb_build_object('number', o.number, 'token', o.token);
end $$;

-- Returns an error message, or null when the change was made. Cancelling puts stock back.
create function set_order_status(p_order uuid, p_status text, p_only_from text default null) returns text
language plpgsql set search_path = '' as $$
declare o public.orders;
begin
  select * into o from public.orders where id = p_order for update;
  if o.id is null then return 'Order not found.'; end if;
  if o.status = p_status then return null; end if;
  if o.status = 'cancelled' then return 'A cancelled order cannot be reopened.'; end if;
  if p_only_from is not null and o.status <> p_only_from then return 'This order is already being prepared. Please call us to change it.'; end if;
  if p_status = 'cancelled' then
    update public.products p set stock = p.stock + i.quantity
    from (select product_id, sum(quantity)::int quantity from public.order_items where order_id = o.id group by 1) i where p.id = i.product_id;
    update public.promo_codes set used = greatest(used - 1, 0) where code = o.promo_code;
  end if;
  update public.orders set status = p_status, paid = paid or p_status = 'delivered' where id = o.id;
  insert into public.order_events (order_id, status) values (o.id, p_status);
  return null;
end $$;

create function admin_stats(p_timezone text) returns jsonb language sql stable set search_path = '' as $$
  with good as (select *, (created_at at time zone p_timezone)::date as day from public.orders where status <> 'cancelled'),
  today as (select (now() at time zone p_timezone)::date as d)
  select jsonb_build_object(
    'revenue30', (select coalesce(sum(total), 0) from good, today where day > d - 30),
    'revenuePrevious30', (select coalesce(sum(total), 0) from good, today where day > d - 60 and day <= d - 30),
    'orders30', (select count(*) from good, today where day > d - 30),
    'ordersToday', (select count(*) from good, today where day = d),
    'toPrepare', (select count(*) from public.orders where status = 'received'),
    'customers', (select count(*) from public.profiles where role = 'customer'),
    'pendingReviews', (select count(*) from public.product_reviews where not approved),
    'newMessages', (select count(*) from public.messages where not handled),
    'days', (select jsonb_agg(jsonb_build_object('day', s.day::date, 'total', coalesce(g.total, 0), 'orders', coalesce(g.n, 0)) order by s.day)
      from today, generate_series(d - 13, d, interval '1 day') s(day) left join (select day, sum(total) total, count(*) n from good group by day) g on g.day = s.day::date),
    'lowStock', (select coalesce(jsonb_agg(x), '[]') from (select id, name, stock from public.products where active and stock <= 10 order by stock, name limit 6) x),
    'topProducts', (select coalesce(jsonb_agg(x), '[]') from (select i.name, sum(i.quantity)::int sold, sum(i.quantity * i.price)::int total
      from public.order_items i join good g on g.id = i.order_id, today where g.day > d - 30 group by i.name order by sold desc, i.name limit 5) x)
  )
$$;

create function admin_customers(p_search text, p_limit int, p_offset int) returns jsonb language sql stable set search_path = '' as $$
  with found as (
    select p.*, count(*) over () total from public.profiles p
    where p_search = '' or position(lower(p_search) in lower(p.name || ' ' || p.email || ' ' || p.phone)) > 0
    order by p.created_at desc limit p_limit offset p_offset)
  select jsonb_build_object('total', coalesce(max(total), 0), 'rows', coalesce(jsonb_agg(jsonb_build_object('id', f.id, 'name', f.name, 'email', f.email,
    'phone', f.phone, 'city', f.city, 'role', f.role, 'created_at', f.created_at, 'orders', o.n, 'spent', o.spent) order by f.created_at desc), '[]'))
  from found f cross join lateral (select count(*) n, coalesce(sum(total), 0) spent from public.orders where user_id = f.id and status <> 'cancelled') o
$$;

-- Lock everything down to the server's secret key.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;
