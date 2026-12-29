-- Add B2B / pharmacy shop registration fields and document photos to profiles.
alter table public.profiles
  add column if not exists shop_name text not null default '',
  add column if not exists shop_owner_name text not null default '',
  add column if not exists licence_no_1 text not null default '',
  add column if not exists licence_no_2 text not null default '',
  add column if not exists gst_number text not null default '',
  add column if not exists licence_photo jsonb,
  add column if not exists shop_photo jsonb;

-- Keep trigger in sync for text fields passed in auth user_metadata.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (
    id, email, name, phone, street, shop_name, shop_owner_name, licence_no_1, licence_no_2, gst_number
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
    left(coalesce(new.raw_user_meta_data->>'gst_number', ''), 20)
  );
  return new;
end $$;

-- Include shop details and document photos in admin customer listing and search.
create or replace function public.admin_customers(p_search text, p_limit int, p_offset int) returns jsonb
language sql stable set search_path = '' as $$
  with found as (
    select p.*, count(*) over () total
    from public.profiles p
    where p_search = '' or position(
      lower(p_search) in lower(
        p.name || ' ' || p.email || ' ' || p.phone || ' ' ||
        p.shop_name || ' ' || p.shop_owner_name || ' ' ||
        p.licence_no_1 || ' ' || p.licence_no_2 || ' ' || p.gst_number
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

-- Protect customer licence and shop photos from ImageKit cleanup.
create or replace function public.unused_images(p_urls text[]) returns setof text
language sql stable set search_path = '' as $$
  select u from unnest(p_urls) u
  where not exists (select 1 from public.products where images @> jsonb_build_array(jsonb_build_object('url', u)))
    and not exists (select 1 from public.categories where image->>'url' = u)
    and not exists (select 1 from public.brands where image->>'url' = u)
    and not exists (select 1 from public.pages where image->>'url' = u)
    and not exists (select 1 from public.order_items where image = u)
    and not exists (select 1 from public.profiles where licence_photo->>'url' = u or shop_photo->>'url' = u)
    and not exists (select 1 from public.settings where position(u in data::text) > 0)
$$;

revoke execute on function public.admin_customers(text, int, int) from public, anon, authenticated;
grant execute on function public.admin_customers(text, int, int) to service_role;
revoke execute on function public.unused_images(text[]) from public, anon, authenticated;
grant execute on function public.unused_images(text[]) to service_role;
