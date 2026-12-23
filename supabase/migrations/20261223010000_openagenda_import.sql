alter table public.events
  add column if not exists external_source text,
  add column if not exists external_uid text,
  add column if not exists source_license_id text,
  add column if not exists source_license_name text,
  add column if not exists source_license_url text,
  add column if not exists source_licensor_name text,
  add column if not exists source_licensor_url text,
  add column if not exists source_updated_at timestamptz,
  add column if not exists image_credits text,
  add column if not exists source_payload jsonb;

create unique index if not exists events_external_source_uid_key
  on public.events (external_source, external_uid)
  where external_source is not null and external_uid is not null;

create or replace function public.upsert_openagenda_event(p_event jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_status text;
begin
  if coalesce(p_event->>'external_uid','') = '' then raise exception 'external_uid is required'; end if;
  if coalesce(p_event->>'title','') = '' then raise exception 'title is required'; end if;
  if coalesce(p_event->>'starts_at','') = '' then raise exception 'starts_at is required'; end if;
  insert into public.events (
    title,slug,description,event_type,starts_at,ends_at,source_id,source_url,status,
    external_source,external_uid,source_license_id,source_license_name,source_license_url,
    source_licensor_name,source_licensor_url,source_updated_at,image_credits,source_payload
  ) values (
    p_event->>'title','openagenda-'||(p_event->>'external_uid'),nullif(p_event->>'description',''),
    coalesce(nullif(p_event->>'event_type',''),'cultural'),(p_event->>'starts_at')::timestamptz,
    nullif(p_event->>'ends_at','')::timestamptz,nullif(p_event->>'source_id','')::uuid,
    nullif(p_event->>'source_url',''),case when p_event->>'cancelled'='true' then 'cancelled' else 'pending' end,
    'openagenda',p_event->>'external_uid',p_event->>'license_id',p_event->>'license_name',
    p_event->>'license_url',p_event->>'licensor_name',p_event->>'licensor_url',
    nullif(p_event->>'source_updated_at','')::timestamptz,nullif(p_event->>'image_credits',''),p_event->'source_payload'
  )
  on conflict (external_source,external_uid) where external_source is not null and external_uid is not null
  do update set title=excluded.title,description=excluded.description,starts_at=excluded.starts_at,
    ends_at=excluded.ends_at,source_id=excluded.source_id,source_url=excluded.source_url,
    source_license_id=excluded.source_license_id,source_license_name=excluded.source_license_name,
    source_license_url=excluded.source_license_url,source_licensor_name=excluded.source_licensor_name,
    source_licensor_url=excluded.source_licensor_url,source_updated_at=excluded.source_updated_at,
    image_credits=excluded.image_credits,source_payload=excluded.source_payload,
    status=case when excluded.status='cancelled' then 'cancelled' else public.events.status end,
    updated_at=now()
  returning id,status into v_id,v_status;
  return v_status;
end; $$;
revoke all on function public.upsert_openagenda_event(jsonb) from public,anon,authenticated;
grant execute on function public.upsert_openagenda_event(jsonb) to service_role;

create table if not exists public.source_agendas (
  id uuid primary key default gen_random_uuid(), provider text not null default 'openagenda',
  external_uid bigint not null, title text not null, slug text, description text, official boolean,
  status text not null default 'discovered' check (status in ('discovered','approved','rejected')),
  last_synced_at timestamptz, discovered_at timestamptz not null default now(),
  updated_at timestamptz not null default now(), unique(provider,external_uid)
);
alter table public.source_agendas enable row level security;
drop policy if exists "admins read discovered source agendas" on public.source_agendas;
create policy "admins read discovered source agendas" on public.source_agendas for select to authenticated
using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin'));
create index if not exists source_agendas_status_idx on public.source_agendas(provider,status);
