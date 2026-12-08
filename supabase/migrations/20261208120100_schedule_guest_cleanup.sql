-- Delete guest (anonymous) accounts and their demo data after 24 hours.
-- Runs hourly via pg_cron.

create extension if not exists pg_cron;

select cron.schedule(
  'delete-expired-guests',
  '17 * * * *',
  $$select public.delete_expired_guests()$$
);
