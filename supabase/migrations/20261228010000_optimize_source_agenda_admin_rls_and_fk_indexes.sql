drop policy if exists "admins read discovered source agendas" on public.source_agendas;
create policy "admins read discovered source agendas"
on public.source_agendas
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'admin'
  )
);

create index if not exists data_change_log_changed_by_idx
  on public.data_change_log (changed_by);
create index if not exists geography_versions_source_id_idx
  on public.geography_versions (source_id);
create index if not exists review_queue_source_record_id_idx
  on public.review_queue (source_record_id);
create index if not exists source_records_last_import_run_id_idx
  on public.source_records (last_import_run_id);
