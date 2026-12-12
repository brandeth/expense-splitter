-- Delete guest (anonymous) accounts and their demo data after 24 hours.
-- Runs hourly via pg_cron. Job names are shared by every app in the project.

create extension if not exists pg_cron;

select cron.schedule(
  'expense-splitter-delete-expired-guests',
  '17 * * * *',
  $$select expense_splitter.delete_expired_guests()$$
);
