# TaskFlow

**A calmer way for teams to plan projects, manage tasks, and keep meaningful work moving.**

**Live app:** [TaskFlow on Vercel](https://build-taskflow-saas-one.vercel.app) — sign in to access a workspace.

**Built by:** [itsdanielworksdev](https://github.com/itsdanielworksdev)

TaskFlow is a project and task management web app built around a shared team workspace. It gives teams a focused overview of project progress and deadlines, with task-level status and priority tracking.

## What it does

- **Workspace dashboard** — see projects, tasks, deadlines, and recent activity in one place.
- **Project management** — create and update projects, set a status, and add descriptions and dates.
- **Task tracking** — add tasks to projects, set priority and due dates, and move work through To do, In progress, In review, and Completed.
- **Team-aware permissions** — workspace owners and admins can manage projects; access is checked on the server for project changes.
- **Account access and recovery** — email/password sign-in and registration, email confirmation, password reset, and profile/workspace details.
- **Responsive interface** — a considered layout for both desktop and smaller screens.

## Screenshots

| Desktop sign-in | Mobile sign-in |
| --- | --- |
| <img src="public/taskflow-sign-in-desktop.png" alt="TaskFlow sign-in screen on desktop" width="720" /> | <img src="public/taskflow-sign-in-mobile.png" alt="TaskFlow sign-in screen on mobile" width="260" /> |

## Technology

- Next.js 16 App Router, React 19, and TypeScript
- Tailwind CSS 4
- Supabase Auth and PostgreSQL, using Supabase SSR clients
- Zod for input validation
- Vercel Analytics

## Architecture

```mermaid
flowchart TD
    Browser[Browser] --> App[Next.js App Router]
    App --> Pages[Server-rendered pages]
    App --> Actions[Server Actions]
    Pages --> Supabase[Cookie-backed Supabase SSR client]
    Actions --> Supabase
    Supabase --> Auth[Supabase Auth]
    Supabase --> Database[Supabase PostgreSQL]
    Database --> RLS[Workspace-scoped row-level security]
```

- `proxy.ts` refreshes Supabase sessions and protects workspace routes.
- Server-rendered pages load the signed-in user’s workspace data.
- Server Actions validate input with Zod and check workspace membership and role before writes.
- PostgreSQL row-level security policies provide a database-level boundary for workspace data.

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

## Supabase database setup

The complete PostgreSQL schema, workspace-scoped row-level security policies, profile trigger, and indexes are versioned in `supabase/migrations/`. The baseline migration matches the foundation version already recorded in the connected Supabase project. A follow-up migration grants authenticated users the `UPDATE` privileges required by the profile, project, and task edit actions; RLS policies continue to restrict which rows they can change.

### Local database

1. Install Docker and start the local Supabase stack:

   ```bash
   pnpm dlx supabase start
   ```

2. Apply the migrations to the local database:

   ```bash
   pnpm dlx supabase db reset
   ```

3. Use the local Supabase URL and anon key printed by `supabase start` in the app's `.env.local`, then run `pnpm dev`.

### Existing Supabase project

Link the CLI to the intended project, then apply pending migrations:

```bash
pnpm dlx supabase link --project-ref <project-ref>
pnpm dlx supabase db push
```

The connected project already records the baseline migration version, so the CLI will apply only migrations it has not recorded. Review migration output before applying changes to any other environment.

### Optional local demo data

`supabase/seed-demo.sql` is intentionally not run automatically. To use it, first create and confirm a test account through Supabase Auth, then in the same local database session set `app.seed_user_id` to that existing account's UUID and execute the seed file. It creates a dedicated `TaskFlow Demo Workspace` with one demo project and three tasks, is safe to rerun, and never creates auth users or modifies unrelated workspaces. Do not run the demo seed against production data.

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

## Testing and verification

Run the available static and production-build checks from the project root:

```bash
pnpm exec tsc --noEmit
pnpm build
```

A dedicated automated test runner is not configured yet, so there is currently no `pnpm test` command. For a manual smoke test with Supabase configured, register and confirm an account, sign in, verify password recovery, create a project and tasks, update their status and priority, and confirm that a non-admin member cannot perform owner/admin-only project actions.

## Project status

TaskFlow is an actively developed project. Authentication, workspace dashboards, project management, task tracking, and reproducible Supabase database setup are included. The local demo seed is explicit and opt-in.
