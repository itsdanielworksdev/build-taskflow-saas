-- The policies already authorize these row updates; the missing table grants
-- prevented authenticated users from reaching those policies for app actions.
BEGIN;

GRANT UPDATE ON TABLE public.profiles, public.projects, public.tasks TO authenticated;

COMMIT;
