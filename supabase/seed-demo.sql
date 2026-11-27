-- Optional LOCAL demo data only. In the same database session, set:
--   SET app.seed_user_id = 'an-existing-auth.users-uuid';
-- This script never creates auth users and never edits existing workspace content.
DO $seed$
DECLARE
  seed_user_id uuid;
  demo_workspace_id uuid;
  demo_project_id uuid;
  demo_slug text;
  project_uuid_text text;
  task_one_id uuid;
  task_two_id uuid;
  task_three_id uuid;
BEGIN
  seed_user_id := NULLIF(current_setting('app.seed_user_id', true), '')::uuid;
  IF seed_user_id IS NULL THEN
    RAISE EXCEPTION 'Set app.seed_user_id to an existing auth.users id before running this optional local seed.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users AS u WHERE u.id = seed_user_id) THEN
    RAISE EXCEPTION 'The supplied app.seed_user_id does not match an existing auth user.';
  END IF;

  demo_slug := 'taskflow-demo-' || pg_catalog.substr(pg_catalog.replace(seed_user_id::text, '-', ''), 1, 8);

  INSERT INTO public.workspaces (name, slug, created_by)
  VALUES ('TaskFlow Demo Workspace', demo_slug, seed_user_id)
  ON CONFLICT (slug) DO NOTHING
  RETURNING id INTO demo_workspace_id;

  IF demo_workspace_id IS NULL THEN
    SELECT w.id INTO demo_workspace_id
    FROM public.workspaces AS w
    WHERE w.slug = demo_slug AND w.created_by = seed_user_id;

    IF demo_workspace_id IS NULL THEN
      RAISE EXCEPTION 'The demo workspace slug is already used by another user; no data was changed.';
    END IF;
  END IF;

  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (demo_workspace_id, seed_user_id, 'owner')
  ON CONFLICT (workspace_id, user_id) DO NOTHING;

  project_uuid_text := pg_catalog.md5(seed_user_id::text || ':taskflow-demo-project');
  demo_project_id := (
    pg_catalog.substr(project_uuid_text, 1, 8) || '-' ||
    pg_catalog.substr(project_uuid_text, 9, 4) || '-' ||
    pg_catalog.substr(project_uuid_text, 13, 4) || '-' ||
    pg_catalog.substr(project_uuid_text, 17, 4) || '-' ||
    pg_catalog.substr(project_uuid_text, 21, 12)
  )::uuid;

  INSERT INTO public.projects (id, workspace_id, name, description, status, created_by)
  VALUES (
    demo_project_id,
    demo_workspace_id,
    'Demo: Website refresh',
    'A small sample project to explore TaskFlow without importing or altering real work.',
    'active',
    seed_user_id
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.project_members (workspace_id, project_id, user_id, role)
  VALUES (demo_workspace_id, demo_project_id, seed_user_id, 'lead')
  ON CONFLICT (project_id, user_id) DO NOTHING;

  project_uuid_text := pg_catalog.md5(seed_user_id::text || ':taskflow-demo-task-1');
  task_one_id := (
    pg_catalog.substr(project_uuid_text, 1, 8) || '-' || pg_catalog.substr(project_uuid_text, 9, 4) || '-' ||
    pg_catalog.substr(project_uuid_text, 13, 4) || '-' || pg_catalog.substr(project_uuid_text, 17, 4) || '-' ||
    pg_catalog.substr(project_uuid_text, 21, 12)
  )::uuid;
  project_uuid_text := pg_catalog.md5(seed_user_id::text || ':taskflow-demo-task-2');
  task_two_id := (
    pg_catalog.substr(project_uuid_text, 1, 8) || '-' || pg_catalog.substr(project_uuid_text, 9, 4) || '-' ||
    pg_catalog.substr(project_uuid_text, 13, 4) || '-' || pg_catalog.substr(project_uuid_text, 17, 4) || '-' ||
    pg_catalog.substr(project_uuid_text, 21, 12)
  )::uuid;
  project_uuid_text := pg_catalog.md5(seed_user_id::text || ':taskflow-demo-task-3');
  task_three_id := (
    pg_catalog.substr(project_uuid_text, 1, 8) || '-' || pg_catalog.substr(project_uuid_text, 9, 4) || '-' ||
    pg_catalog.substr(project_uuid_text, 13, 4) || '-' || pg_catalog.substr(project_uuid_text, 17, 4) || '-' ||
    pg_catalog.substr(project_uuid_text, 21, 12)
  )::uuid;

  INSERT INTO public.tasks (id, workspace_id, project_id, title, description, status, priority, assignee_id, due_date, position, created_by)
  VALUES
    (task_one_id, demo_workspace_id, demo_project_id, 'Review the project brief', 'Align the team on audience, scope, and success criteria.', 'completed', 'medium', seed_user_id, CURRENT_DATE - 1, 0, seed_user_id),
    (task_two_id, demo_workspace_id, demo_project_id, 'Prepare the visual direction', 'Collect references and agree on the main page structure.', 'in_progress', 'high', seed_user_id, CURRENT_DATE + 3, 1, seed_user_id),
    (task_three_id, demo_workspace_id, demo_project_id, 'Publish the first draft', 'Share a review-ready version with the team.', 'todo', 'medium', seed_user_id, CURRENT_DATE + 7, 2, seed_user_id)
  ON CONFLICT (id) DO NOTHING;
END;
$seed$;
