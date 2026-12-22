-- Ejecutar una vez en el SQL Editor de un proyecto Supabase dedicado.
create table if not exists public.bp_events (
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 visit_id text not null, event text not null, label text not null default '',
 path text not null default '/', lang text not null default 'es',
 device text not null default 'unknown', source text not null default 'direct',
 country text not null default '', city text not null default ''
);
create index if not exists bp_events_created_idx on public.bp_events(created_at);
alter table public.bp_events enable row level security;
revoke all on public.bp_events from anon, authenticated;
grant insert,select,delete on public.bp_events to service_role;
create table if not exists public.bp_login_limits(bucket text primary key, started_at timestamptz default now(), attempts integer default 1);
alter table public.bp_login_limits enable row level security;
revoke all on public.bp_login_limits from anon,authenticated;
create or replace function public.bp_allow_login(p_bucket text) returns boolean
language plpgsql security definer set search_path=public as $$
declare n integer;
begin
 delete from bp_login_limits where started_at<now()-interval '1 day';
 insert into bp_login_limits(bucket,started_at,attempts) values(p_bucket,now(),1)
 on conflict(bucket) do update set
 attempts=case when bp_login_limits.started_at < now()-interval '15 minutes' then 1 else bp_login_limits.attempts+1 end,
 started_at=case when bp_login_limits.started_at < now()-interval '15 minutes' then now() else bp_login_limits.started_at end
 returning attempts into n;
 return n<=8;
end $$;
revoke all on function public.bp_allow_login(text) from public,anon,authenticated;
grant execute on function public.bp_allow_login(text) to service_role;
create or replace function public.bp_dashboard(p_days integer default 7) returns jsonb
language sql stable security definer set search_path=public as $$
with e as (select * from bp_events where created_at >= now()-make_interval(days=>least(greatest(p_days,1),90))),
v as (select * from e where event='visit')
select jsonb_build_object(
 'visits',(select count(*) from v),
 'whatsapp',(select count(*) from e where event='whatsapp'),
 'forms',(select count(*) from e where event='form_submit'),
 'contact',(select count(distinct visit_id) from e where event='section' and label='contacto'),
 'end',(select count(distinct visit_id) from e where event='depth' and label='95'),
 'daily',coalesce((select jsonb_agg(q order by label) from (select (created_at at time zone 'America/Sao_Paulo')::date::text label,count(*) value from v group by 1) q),'[]'),
 'hours',coalesce((select jsonb_agg(q order by label) from (select to_char(h,'FM00') label,coalesce(c.n,0) value from generate_series(0,23) h left join (select extract(hour from created_at at time zone 'America/Sao_Paulo')::integer h,count(*) n from v group by 1)c on c.h=h) q),'[]'),
 'country',coalesce((select jsonb_agg(q order by value desc) from (select coalesce(nullif(country,''),'Sin datos') label,count(*) value from v group by 1 order by 2 desc limit 20)q),'[]'),
 'city',coalesce((select jsonb_agg(q order by value desc) from (select coalesce(nullif(city,''),'Sin datos') label,count(*) value from v group by 1 order by 2 desc limit 20)q),'[]'),
 'device',coalesce((select jsonb_agg(q order by value desc) from (select device label,count(*) value from v group by 1)q),'[]'),
 'language',coalesce((select jsonb_agg(q order by value desc) from (select lang label,count(*) value from v group by 1)q),'[]'),
 'sources',coalesce((select jsonb_agg(q order by value desc) from (select source label,count(*) value from v group by 1 order by 2 desc limit 30)q),'[]'),
 'sections',coalesce((select jsonb_agg(q order by value desc) from (select label,count(distinct visit_id) value from e where event='section' group by 1)q),'[]'),
 'depth',coalesce((select jsonb_agg(q order by label) from (select label,count(distinct visit_id) value from e where event='depth' group by 1)q),'[]'),
 'interactions',coalesce((select jsonb_agg(q order by value desc) from (select label,count(*) value from e where event in('click','detail','whatsapp') group by 1 order by 2 desc limit 100)q),'[]')
);
$$;
revoke all on function public.bp_dashboard(integer) from public,anon,authenticated;
grant execute on function public.bp_dashboard(integer) to service_role;
