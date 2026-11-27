# TaskFlow

**A calmer way for teams to plan projects, manage tasks, and keep meaningful work moving.**

TaskFlow is a project and task management web app built around a shared team workspace. It gives teams a focused overview of project progress and deadlines, with task-level status and priority tracking.

## What it does

- **Workspace dashboard** — see projects, tasks, deadlines, and recent activity in one place.
- **Project management** — create and update projects, set a status, and add descriptions and dates.
- **Task tracking** — add tasks to projects, set priority and due dates, and move work through To do, In progress, In review, and Completed.
- **Team-aware permissions** — workspace owners and admins can manage projects; access is checked on the server for project changes.
- **Account access and recovery** — email/password sign-in and registration, email confirmation, password reset, and profile/workspace details.
- **Responsive interface** — a considered layout for both desktop and smaller screens.

## Technology

- Next.js 16 App Router, React 19, and TypeScript
- Tailwind CSS 4
- Supabase Auth and PostgreSQL, using Supabase SSR clients
- Zod for input validation
- Vercel Analytics

## Run locally

### Requirements

- Node.js compatible with the project (Node.js 20.9 or newer recommended)
- pnpm (the repository uses pnpm 12)
- A Supabase project with the database schema and policies expected by the app

### Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Add the following variables to `.env.local` in the project root:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

   Alternatively, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` can be used in place of `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Keep secret/service-role keys out of browser-facing environment variables and source control.

3. Start the development server:

   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Supabase data requirements

The application expects workspace and project data including `profiles`, `workspaces`, `workspace_members`, `projects`, `project_members`, `tasks`, and `activity_logs`, plus a `create_workspace` database function. Configure Supabase Auth email confirmation and the appropriate database policies for your project.

**Database migrations and seed data are not included in this repository yet.** A Supabase project with the required schema and policies must be provisioned before all workspace features can run.

## Project structure

```text
app/                         App Router pages and server actions
components/taskflow/         TaskFlow auth, dashboard, and project UI
components/ui/               Shared UI primitives
lib/supabase/                Supabase browser and server clients
```

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Run the local development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve a production build |

## Project status

TaskFlow is an actively developed project. Authentication, workspace dashboards, project management, and task tracking are implemented; database setup and migrations remain external to this repository.
