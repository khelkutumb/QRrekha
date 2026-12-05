-- Rename policy labels without changing the legacy bucket's access rules.
-- The old bucket remains only for the temporary qrivora-api compatibility endpoint.
ALTER POLICY "Qrivora avatars are publicly readable"
  ON storage.objects RENAME TO "Legacy Qrrekha avatars are publicly readable";
ALTER POLICY "Users upload own Qrivora avatars"
  ON storage.objects RENAME TO "Legacy Qrrekha users upload own avatars";
ALTER POLICY "Users update own Qrivora avatars"
  ON storage.objects RENAME TO "Legacy Qrrekha users update own avatars";
ALTER POLICY "Users delete own Qrivora avatars"
  ON storage.objects RENAME TO "Legacy Qrrekha users delete own avatars";
