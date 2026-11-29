-- Remembers who has finished (or skipped) the setup steps after their first login,
-- so onboarding shows once per person on any phone.

begin;

alter table public."user" add column onboarded_at timestamptz;

-- People already using the app shouldn't be sent through setup again
update public."user" set onboarded_at = now() where onboarded_at is null;

commit;
