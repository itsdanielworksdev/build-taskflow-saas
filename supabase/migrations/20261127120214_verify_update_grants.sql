-- Keep the database privilege contract explicit during a fresh migration run.
BEGIN;

DO $verify$
BEGIN
  IF NOT has_table_privilege('authenticated', 'public.profiles', 'UPDATE') THEN
    RAISE EXCEPTION 'authenticated must have UPDATE on public.profiles';
  END IF;
  IF NOT has_table_privilege('authenticated', 'public.projects', 'UPDATE') THEN
    RAISE EXCEPTION 'authenticated must have UPDATE on public.projects';
  END IF;
  IF NOT has_table_privilege('authenticated', 'public.tasks', 'UPDATE') THEN
    RAISE EXCEPTION 'authenticated must have UPDATE on public.tasks';
  END IF;
END;
$verify$;

COMMIT;
