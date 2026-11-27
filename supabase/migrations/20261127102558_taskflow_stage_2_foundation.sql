-- Canonical baseline for the TaskFlow schema. This version is already recorded
-- in the connected Supabase project; keep this file aligned with that baseline.
BEGIN;

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CONSTRAINT workspaces_name_check CHECK (char_length(trim(name)) BETWEEN 1 AND 80),
  slug text NOT NULL CONSTRAINT workspaces_slug_key UNIQUE,
  created_by uuid NOT NULL CONSTRAINT workspaces_created_by_fkey REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.workspace_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL CONSTRAINT workspace_members_workspace_id_fkey REFERENCES public.workspaces(id) ON DELETE CASCADE,
  user_id uuid NOT NULL CONSTRAINT workspace_members_user_id_fkey REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CONSTRAINT workspace_members_role_check CHECK (role = ANY (ARRAY['owner', 'admin', 'member'])),
  joined_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT workspace_members_workspace_id_id_key UNIQUE (workspace_id, id),
  CONSTRAINT workspace_members_workspace_id_user_id_key UNIQUE (workspace_id, user_id)
);

CREATE TABLE public.projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL CONSTRAINT projects_workspace_id_fkey REFERENCES public.workspaces(id) ON DELETE CASCADE,
  name text NOT NULL CONSTRAINT projects_name_check CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'active' CONSTRAINT projects_status_check CHECK (status = ANY (ARRAY['planned', 'active', 'on_hold', 'completed'])),
  start_date date,
  due_date date,
  created_by uuid NOT NULL CONSTRAINT projects_created_by_fkey REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT projects_check CHECK (start_date IS NULL OR due_date IS NULL OR start_date <= due_date),
  CONSTRAINT projects_id_workspace_id_key UNIQUE (id, workspace_id)
);

CREATE TABLE public.project_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  project_id uuid NOT NULL,
  user_id uuid NOT NULL CONSTRAINT project_members_user_id_fkey REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member' CONSTRAINT project_members_role_check CHECK (role = ANY (ARRAY['lead', 'member'])),
  added_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT project_members_project_id_user_id_key UNIQUE (project_id, user_id),
  CONSTRAINT project_members_project_id_workspace_id_fkey FOREIGN KEY (project_id, workspace_id) REFERENCES public.projects(id, workspace_id) ON DELETE CASCADE
);

CREATE TABLE public.tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  project_id uuid NOT NULL,
  title text NOT NULL CONSTRAINT tasks_title_check CHECK (char_length(trim(title)) BETWEEN 1 AND 200),
  description text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'todo' CONSTRAINT tasks_status_check CHECK (status = ANY (ARRAY['todo', 'in_progress', 'in_review', 'completed'])),
  priority text NOT NULL DEFAULT 'medium' CONSTRAINT tasks_priority_check CHECK (priority = ANY (ARRAY['low', 'medium', 'high', 'urgent'])),
  assignee_id uuid CONSTRAINT tasks_assignee_id_fkey REFERENCES auth.users(id) ON DELETE SET NULL,
  due_date date,
  position integer NOT NULL DEFAULT 0,
  created_by uuid NOT NULL CONSTRAINT tasks_created_by_fkey REFERENCES auth.users(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT tasks_project_id_workspace_id_fkey FOREIGN KEY (project_id, workspace_id) REFERENCES public.projects(id, workspace_id) ON DELETE CASCADE,
  CONSTRAINT tasks_id_workspace_id_key UNIQUE (id, workspace_id)
);

CREATE TABLE public.task_comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL,
  task_id uuid NOT NULL,
  author_id uuid NOT NULL CONSTRAINT task_comments_author_id_fkey REFERENCES auth.users(id) ON DELETE RESTRICT,
  body text NOT NULL CONSTRAINT task_comments_body_check CHECK (char_length(trim(body)) BETWEEN 1 AND 5000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT task_comments_task_id_workspace_id_fkey FOREIGN KEY (task_id, workspace_id) REFERENCES public.tasks(id, workspace_id) ON DELETE CASCADE
);

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL CONSTRAINT notifications_workspace_id_fkey REFERENCES public.workspaces(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL CONSTRAINT notifications_recipient_id_fkey REFERENCES auth.users(id) ON DELETE CASCADE,
  task_id uuid,
  type text NOT NULL CONSTRAINT notifications_type_check CHECK (type = ANY (ARRAY['assignment', 'comment', 'due_date', 'workspace_invite', 'system'])),
  title text NOT NULL CONSTRAINT notifications_title_check CHECK (char_length(trim(title)) BETWEEN 1 AND 160),
  body text NOT NULL DEFAULT '',
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT notifications_task_id_workspace_id_fkey FOREIGN KEY (task_id, workspace_id) REFERENCES public.tasks(id, workspace_id) ON DELETE CASCADE
);

CREATE TABLE public.activity_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL CONSTRAINT activity_logs_workspace_id_fkey REFERENCES public.workspaces(id) ON DELETE CASCADE,
  actor_id uuid NOT NULL CONSTRAINT activity_logs_actor_id_fkey REFERENCES auth.users(id) ON DELETE RESTRICT,
  entity_type text NOT NULL CONSTRAINT activity_logs_entity_type_check CHECK (entity_type = ANY (ARRAY['workspace', 'project', 'task', 'comment', 'member'])),
  entity_id uuid NOT NULL,
  action text NOT NULL CONSTRAINT activity_logs_action_check CHECK (char_length(trim(action)) BETWEEN 1 AND 80),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX activity_logs_workspace_created_idx ON public.activity_logs (workspace_id, created_at DESC);
CREATE INDEX notifications_recipient_unread_idx ON public.notifications (recipient_id, created_at DESC) WHERE read_at IS NULL;
CREATE INDEX project_members_user_project_idx ON public.project_members (user_id, project_id);
CREATE INDEX projects_workspace_status_idx ON public.projects (workspace_id, status);
CREATE INDEX task_comments_task_created_idx ON public.task_comments (task_id, created_at DESC);
CREATE INDEX tasks_assignee_due_idx ON public.tasks (assignee_id, due_date) WHERE assignee_id IS NOT NULL;
CREATE INDEX tasks_project_position_idx ON public.tasks (project_id, "position");
CREATE INDEX tasks_workspace_status_due_idx ON public.tasks (workspace_id, status, due_date);
CREATE INDEX workspace_members_user_workspace_idx ON public.workspace_members (user_id, workspace_id);

CREATE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at := pg_catalog.now();
  RETURN NEW;
END;
$function$;

CREATE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (
    NEW.id,
    COALESCE(
      NULLIF(pg_catalog.btrim(NEW.raw_user_meta_data ->> 'display_name'), ''),
      pg_catalog.split_part(COALESCE(NEW.email, ''), '@', 1)
    )
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$function$;

CREATE FUNCTION public.has_workspace_role(target_workspace_id uuid, allowed_roles text[])
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members AS wm
    WHERE wm.workspace_id = target_workspace_id
      AND wm.user_id = auth.uid()
      AND wm.role = ANY (allowed_roles)
  );
$function$;

CREATE FUNCTION public.is_workspace_member(target_workspace_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM public.workspace_members AS wm
    WHERE wm.workspace_id = target_workspace_id
      AND wm.user_id = auth.uid()
  );
$function$;

CREATE FUNCTION public.create_workspace(workspace_name text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  new_workspace_id uuid := pg_catalog.gen_random_uuid();
  cleaned_name text := pg_catalog.btrim(workspace_name);
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF cleaned_name IS NULL OR pg_catalog.char_length(cleaned_name) NOT BETWEEN 1 AND 80 THEN
    RAISE EXCEPTION 'Workspace name must be between 1 and 80 characters' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.workspaces (id, name, slug, created_by)
  VALUES (
    new_workspace_id,
    cleaned_name,
    pg_catalog.btrim(pg_catalog.regexp_replace(pg_catalog.lower(cleaned_name), '[^a-z0-9]+', '-', 'g'), '-') || '-' || pg_catalog.substr(new_workspace_id::text, 1, 8),
    auth.uid()
  );

  INSERT INTO public.workspace_members (workspace_id, user_id, role)
  VALUES (new_workspace_id, auth.uid(), 'owner');

  RETURN new_workspace_id;
END;
$function$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER workspaces_updated_at BEFORE UPDATE ON public.workspaces FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER tasks_updated_at BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER task_comments_updated_at BEFORE UPDATE ON public.task_comments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select_own ON public.profiles FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
CREATE POLICY profiles_insert_own ON public.profiles FOR INSERT TO authenticated WITH CHECK (id = (SELECT auth.uid()));
CREATE POLICY profiles_update_own ON public.profiles FOR UPDATE TO authenticated USING (id = (SELECT auth.uid())) WITH CHECK (id = (SELECT auth.uid()));

CREATE POLICY workspaces_select_member ON public.workspaces FOR SELECT TO authenticated USING (public.is_workspace_member(id));
CREATE POLICY workspaces_update_admin ON public.workspaces FOR UPDATE TO authenticated USING (public.has_workspace_role(id, ARRAY['owner', 'admin'])) WITH CHECK (public.has_workspace_role(id, ARRAY['owner', 'admin']));
CREATE POLICY workspaces_delete_owner ON public.workspaces FOR DELETE TO authenticated USING (public.has_workspace_role(id, ARRAY['owner']));

CREATE POLICY workspace_members_select_member ON public.workspace_members FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY workspace_members_insert_admin ON public.workspace_members FOR INSERT TO authenticated WITH CHECK (
  public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
  AND (role <> 'owner' OR public.has_workspace_role(workspace_id, ARRAY['owner']))
  AND user_id IN (
    SELECT wm.user_id FROM public.workspace_members AS wm WHERE wm.workspace_id = workspace_members.workspace_id
  )
);
CREATE POLICY workspace_members_update_admin ON public.workspace_members FOR UPDATE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']))
WITH CHECK (
  public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
  AND (role <> 'owner' OR public.has_workspace_role(workspace_id, ARRAY['owner']))
);
CREATE POLICY workspace_members_delete_admin_or_self ON public.workspace_members FOR DELETE TO authenticated USING (
  public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
  OR ((user_id = (SELECT auth.uid())) AND role <> 'owner')
);

CREATE POLICY projects_select_member ON public.projects FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY projects_insert_admin ON public.projects FOR INSERT TO authenticated WITH CHECK (
  public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
  AND created_by = (SELECT auth.uid())
);
CREATE POLICY projects_update_admin ON public.projects FOR UPDATE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']))
WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));
CREATE POLICY projects_delete_admin ON public.projects FOR DELETE TO authenticated USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY project_members_select_member ON public.project_members FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY project_members_insert_admin ON public.project_members FOR INSERT TO authenticated WITH CHECK (
  public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
  AND EXISTS (
    SELECT 1 FROM public.workspace_members AS wm
    WHERE wm.workspace_id = project_members.workspace_id
      AND wm.user_id = project_members.user_id
  )
);
CREATE POLICY project_members_update_admin ON public.project_members FOR UPDATE TO authenticated
USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']))
WITH CHECK (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));
CREATE POLICY project_members_delete_admin ON public.project_members FOR DELETE TO authenticated USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY tasks_select_member ON public.tasks FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY tasks_insert_member ON public.tasks FOR INSERT TO authenticated WITH CHECK (
  public.is_workspace_member(workspace_id)
  AND created_by = (SELECT auth.uid())
  AND (assignee_id IS NULL OR EXISTS (
    SELECT 1 FROM public.workspace_members AS wm
    WHERE wm.workspace_id = tasks.workspace_id AND wm.user_id = tasks.assignee_id
  ))
);
CREATE POLICY tasks_update_member ON public.tasks FOR UPDATE TO authenticated
USING (public.is_workspace_member(workspace_id))
WITH CHECK (
  public.is_workspace_member(workspace_id)
  AND (assignee_id IS NULL OR EXISTS (
    SELECT 1 FROM public.workspace_members AS wm
    WHERE wm.workspace_id = tasks.workspace_id AND wm.user_id = tasks.assignee_id
  ))
);
CREATE POLICY tasks_delete_admin ON public.tasks FOR DELETE TO authenticated USING (public.has_workspace_role(workspace_id, ARRAY['owner', 'admin']));

CREATE POLICY task_comments_select_member ON public.task_comments FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY task_comments_insert_member ON public.task_comments FOR INSERT TO authenticated WITH CHECK (
  public.is_workspace_member(workspace_id) AND author_id = (SELECT auth.uid())
);
CREATE POLICY task_comments_update_author ON public.task_comments FOR UPDATE TO authenticated
USING (author_id = (SELECT auth.uid()))
WITH CHECK (author_id = (SELECT auth.uid()));
CREATE POLICY task_comments_delete_author_or_admin ON public.task_comments FOR DELETE TO authenticated USING (
  author_id = (SELECT auth.uid()) OR public.has_workspace_role(workspace_id, ARRAY['owner', 'admin'])
);

CREATE POLICY notifications_select_recipient ON public.notifications FOR SELECT TO authenticated USING (
  recipient_id = (SELECT auth.uid()) AND public.is_workspace_member(workspace_id)
);
CREATE POLICY notifications_update_recipient ON public.notifications FOR UPDATE TO authenticated
USING (recipient_id = (SELECT auth.uid()) AND public.is_workspace_member(workspace_id))
WITH CHECK (recipient_id = (SELECT auth.uid()) AND public.is_workspace_member(workspace_id));

CREATE POLICY activity_logs_select_member ON public.activity_logs FOR SELECT TO authenticated USING (public.is_workspace_member(workspace_id));
CREATE POLICY activity_logs_insert_member ON public.activity_logs FOR INSERT TO authenticated WITH CHECK (
  public.is_workspace_member(workspace_id) AND actor_id = (SELECT auth.uid())
);

REVOKE ALL ON TABLE public.profiles, public.workspaces, public.workspace_members, public.projects, public.project_members, public.tasks, public.task_comments, public.notifications, public.activity_logs FROM anon, authenticated;
GRANT SELECT, INSERT ON TABLE public.profiles TO authenticated;
GRANT SELECT, DELETE ON TABLE public.workspaces TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.workspace_members TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.projects TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.project_members TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.tasks TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.task_comments TO authenticated;
GRANT SELECT ON TABLE public.notifications TO authenticated;
GRANT SELECT, INSERT ON TABLE public.activity_logs TO authenticated;

REVOKE ALL ON FUNCTION public.create_workspace(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.has_workspace_role(uuid, text[]) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_workspace_member(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_workspace(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.has_workspace_role(uuid, text[]) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_workspace_member(uuid) TO authenticated;

COMMIT;
