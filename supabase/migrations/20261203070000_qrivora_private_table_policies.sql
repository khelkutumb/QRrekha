create policy "Deny direct public access to edit-key hashes"
  on public.profile_edit_keys for all to anon, authenticated
  using (false) with check (false);
create policy "Deny direct public access to rate-limit counters"
  on public.api_rate_limits for all to anon, authenticated
  using (false) with check (false);