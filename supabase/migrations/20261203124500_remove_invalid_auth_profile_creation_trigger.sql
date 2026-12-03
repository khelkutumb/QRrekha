-- Social QR profiles are created explicitly by the authenticated creator API.
-- Do not create an incomplete public profile during Auth signup: profiles.slug is required.
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists private.handle_new_user();
