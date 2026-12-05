-- Remove obsolete QRivora storage policy labels. The empty legacy bucket is retained because Storage bucket deletion must use the Storage API.
DROP POLICY IF EXISTS "Qrivora avatars are publicly readable" ON storage.objects;
DROP POLICY IF EXISTS "Users upload own Qrivora avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users update own Qrivora avatars" ON storage.objects;
DROP POLICY IF EXISTS "Users delete own Qrivora avatars" ON storage.objects;
