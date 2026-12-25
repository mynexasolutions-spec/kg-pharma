-- Small counter used to slow down password guessing and form spam.
create table rate_limits (
  key text primary key,
  hits int not null,
  resets_at timestamptz not null
);
alter table rate_limits enable row level security;
revoke all on rate_limits from anon, authenticated;
grant all on rate_limits to service_role;

create function allow_request(p_key text, p_max int, p_seconds int) returns boolean
language plpgsql set search_path = '' as $$
declare v_hits int;
begin
  delete from public.rate_limits where resets_at < now() - interval '1 day';
  insert into public.rate_limits as r (key, hits, resets_at) values (p_key, 1, now() + make_interval(secs => p_seconds))
  on conflict (key) do update set
    hits = case when r.resets_at < now() then 1 else r.hits + 1 end,
    resets_at = case when r.resets_at < now() then excluded.resets_at else r.resets_at end
  returning hits into v_hits;
  return v_hits <= p_max;
end $$;
revoke execute on function allow_request(text, int, int) from public, anon, authenticated;
grant execute on function allow_request(text, int, int) to service_role;
