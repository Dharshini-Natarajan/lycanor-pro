-- =============================================================================
-- LYCANOR — Private Storage Bucket RLS Policies
-- =============================================================================

-- Users can manage files inside their own <auth.uid()>/ prefix across private buckets
create policy "storage_own_folder_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id in ('lycanor-avatars', 'lycanor-community', 'lycanor-study', 'lycanor-assessments', 'lycanor-projects', 'lycanor-support')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "storage_own_folder_select" on storage.objects
  for select to authenticated
  using (
    bucket_id in ('lycanor-avatars', 'lycanor-study', 'lycanor-assessments', 'lycanor-projects', 'lycanor-support')
    and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin())
  );

create policy "storage_community_select" on storage.objects
  for select to authenticated
  using (bucket_id = 'lycanor-community');

create policy "storage_own_folder_delete" on storage.objects
  for delete to authenticated
  using (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
  );
