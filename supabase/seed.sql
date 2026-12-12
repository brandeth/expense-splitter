-- Local development seed. Runs after the migrations on `supabase db reset`.
-- Never runs against the hosted project.
--
-- Test account for the local stack only:
--   email:    dev@expense-splitter.test
--   password: local-dev-password
-- Sign in at http://localhost:3000/sign-in. Use "Add example groups" (or the
-- guest demo) to load the sample groups.

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
) values (
  '00000000-0000-0000-0000-000000000000',
  'd0d0d0d0-0000-4000-8000-000000000001',
  'authenticated',
  'authenticated',
  'dev@expense-splitter.test',
  extensions.crypt('local-dev-password', extensions.gen_salt('bf')),
  now(),
  '{"provider": "email", "providers": ["email"]}',
  '{"display_name": "Dev Tester", "app": "expense-splitter"}',
  now(),
  now(),
  '', '', '', ''
);

insert into auth.identities (
  id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
) values (
  gen_random_uuid(),
  'd0d0d0d0-0000-4000-8000-000000000001',
  'd0d0d0d0-0000-4000-8000-000000000001',
  '{"sub": "d0d0d0d0-0000-4000-8000-000000000001", "email": "dev@expense-splitter.test", "email_verified": true}',
  'email',
  now(),
  now(),
  now()
);
