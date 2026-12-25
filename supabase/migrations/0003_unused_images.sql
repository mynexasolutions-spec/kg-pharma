-- Which of these picture addresses nothing in the store uses any more, so they are safe to delete.
create function unused_images(p_urls text[]) returns setof text language sql stable set search_path = '' as $$
  select u from unnest(p_urls) u
  where not exists (select 1 from public.products where images @> jsonb_build_array(jsonb_build_object('url', u)))
    and not exists (select 1 from public.categories where image->>'url' = u)
    and not exists (select 1 from public.brands where image->>'url' = u)
    and not exists (select 1 from public.pages where image->>'url' = u)
    and not exists (select 1 from public.order_items where image = u)
    and not exists (select 1 from public.settings where position(u in data::text) > 0)
$$;
revoke execute on function unused_images(text[]) from public, anon, authenticated;
grant execute on function unused_images(text[]) to service_role;
