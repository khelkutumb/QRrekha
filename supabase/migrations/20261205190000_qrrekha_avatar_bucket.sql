-- Add the Rekha-named avatar bucket for the active Qrrekha API.
-- Keep the empty legacy qrivora bucket and its policies temporarily for the old API alias.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('qrrekha-avatars', 'qrrekha-avatars', true, 5242880, ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Qrrekha avatars are publicly readable"
  ON storage.objects FOR SELECT TO anon, authenticated
  USING (bucket_id = 'qrrekha-avatars');

CREATE POLICY "Users upload own Qrrekha avatars"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'qrrekha-avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid()::text));

CREATE POLICY "Users update own Qrrekha avatars"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'qrrekha-avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid()::text))
  WITH CHECK (bucket_id = 'qrrekha-avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid()::text));

CREATE POLICY "Users delete own Qrrekha avatars"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'qrrekha-avatars' AND (storage.foldername(name))[1] = (SELECT auth.uid()::text));
