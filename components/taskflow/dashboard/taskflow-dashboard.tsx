'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Activity, ArrowDownRight, ArrowRight, Bell, CalendarDays, Check, CheckCircle2,
  ChevronDown, CircleHelp, Clock3, FolderKanban, LayoutDashboard, ListTodo,
  LogOut, Menu, Moon, MoreHorizontal, Search, Settings2, Sun, Users2, Workflow, X,
} from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { BrandMark } from '@/components/taskflow/brand-mark'
import { createClient } from '@/lib/supabase/client'

type Project = { id: string; name: string; status: string; due_date: string | null; updated_at: string }
type Task = { id: string; title: string; status: string; priority: string; due_date: string | null; project_id: string; created_at: string }
type ActivityItem = { id: string; action: string; entity_type: string; created_at: string }

const dateFormatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' })
const timeFormatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })

function initials(name: string) {
  return name.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'TF'
}

function readableStatus(status: string) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function TaskflowDashboard({
  displayName, email, workspaceName, workspaceRole, projects, tasks, activity, notice,
}: {
  displayName: string
  email: string
  workspaceName: string
  workspaceRole: string
  projects: Project[]
  tasks: Task[]
  activity: ActivityItem[]
  notice: string
}) {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [isDark, setIsDark] = useState(false)

  const projectMap = useMemo(() => new Map(projects.map((project) => [project.id, project.name])), [projects])
  const filteredTasks = useMemo(() => {
    const search = query.trim().toLocaleLowerCase()
    return tasks.filter((task) => !search || `${task.title} ${projectMap.get(task.project_id) ?? ''} ${task.status} ${task.priority}`.toLocaleLowerCase().includes(search))
  }, [projectMap, query, tasks])
  const today = new Date().toISOString().slice(0, 10)
  const completedTasks = tasks.filter((task) => task.status === 'completed').length
  const activeProjects = projects.filter((project) => project.status === 'active').length
  const pendingTasks = tasks.filter((task) => task.status !== 'completed').length
  const overdueTasks = tasks.filter((task) => task.status !== 'completed' && task.due_date && task.due_date < today).length
  const upcomingTasks = tasks.filter((task) => task.status !== 'completed' && task.due_date && task.due_date >= today).slice(0, 5)
  const statusCounts = [
    { label: 'To do', status: 'todo', count: tasks.filter((task) => task.status === 'todo').length },
    { label: 'In progress', status: 'in_progress', count: tasks.filter((task) => task.status === 'in_progress').length },
    { label: 'In review', status: 'in_review', count: tasks.filter((task) => task.status === 'in_review').length },
    { label: 'Completed', status: 'completed', count: completedTasks },
  ]
  const taskTotal = tasks.length
  const greetingName = displayName.trim().split(/\s+/)[0] || 'there'

  async function handleSignOut() {
    setSigningOut(true)
    const { error } = await createClient().auth.signOut()
    if (error) {
      setSigningOut(false)
      return
    }
    router.replace('/')
    router.refresh()
  }

  function toggleTheme() {
    const next = !isDark
    document.documentElement.classList.toggle('dark', next)
    setIsDark(next)
  }

  const navigation = [
    { label: 'Overview', href: '#overview', icon: LayoutDashboard, active: true },
    { label: 'My tasks', href: '#my-tasks', icon: ListTodo },
    { label: 'Projects', href: '/workspace/projects', icon: FolderKanban },
    { label: 'Deadlines', href: '#deadlines', icon: CalendarDays },
    { label: 'Team', href: '#team', icon: Users2 },
  ]

  return (
    <div className="tf-dashboard-shell">
      <aside className={`tf-sidebar${menuOpen ? ' tf-sidebar-open' : ''}`} aria-label="Workspace sidebar">
        <div className="tf-sidebar-top">
          <div className="tf-brand-row"><BrandMark /><button className="tf-mobile-close" type="button" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X /></button></div>
          <div className="tf-workspace-switcher" aria-label={`Current workspace: ${workspaceName}`}>
            <span className="tf-workspace-avatar">{initials(workspaceName)}</span>
            <span className="tf-workspace-copy"><strong>{workspaceName}</strong><small>{readableStatus(workspaceRole || 'member')} workspace</small></span>
            <ChevronDown aria-hidden="true" />
          </div>
          <p className="tf-sidebar-label">WORKSPACE</p>
          <nav className="tf-navigation" aria-label="Main navigation">
            {navigation.map(({ label, href, icon: Icon, active }) => (
              <a key={label} className={`tf-nav-link${active ? ' is-active' : ''}`} href={href} aria-current={active ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
                <Icon aria-hidden="true" /><span>{label}</span>{label === 'My tasks' && <span className="tf-nav-count">{String(pendingTasks).padStart(2, '0')}</span>}
              </a>
            ))}
          </nav>
          <div className="tf-project-heading"><p className="tf-sidebar-label">YOUR PROJECTS</p><a href="#projects" aria-label="View projects"><ArrowRight /></a></div>
          {projects.length ? <div className="tf-project-links">{projects.slice(0, 4).map((project, index) => <Link href={`/workspace/projects/${project.id}`} className="tf-project-link" key={project.id}><i className={`tf-project-dot tf-dot-${index % 3}`} /><span>{project.name}</span></Link>)}</div> : <p className="tf-sidebar-empty">Projects you create will show here.</p>}
        </div>
        <div className="tf-sidebar-bottom">
          <span className="tf-utility-link"><CircleHelp aria-hidden="true" /> Workspace help</span>
          <Link className="tf-profile-link" href="/profile"><span className="tf-profile-avatar">{initials(displayName)}</span><span className="tf-workspace-copy"><strong>{displayName}</strong><small>{email}</small></span><Settings2 aria-hidden="true" /></Link>
          <button className="tf-theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}>{isDark ? <Sun /> : <Moon />}<span>{isDark ? 'Light appearance' : 'Dark appearance'}</span></button>
          <button className="tf-signout-link" type="button" onClick={handleSignOut} disabled={signingOut}><LogOut aria-hidden="true" />{signingOut ? 'Signing out…' : 'Sign out'}</button>
        </div>
      </aside>
      {menuOpen && <button className="tf-mobile-backdrop" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}

      <div className="tf-main-area">
        <header className="tf-topbar">
          <button className="tf-mobile-menu" type="button" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu /></button>
          <div className="tf-breadcrumb"><span>{workspaceName}</span><span aria-hidden="true">/</span><strong>Overview</strong></div>
          <div className="tf-topbar-actions">
            <label className="tf-search-box"><Search aria-hidden="true" /><span className="sr-only">Search dashboard tasks</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks" /></label>
            <span className="tf-icon-action tf-notification-indicator" aria-label="Notifications are not available yet"><Bell /></span>
            <span className="tf-topbar-divider" aria-hidden="true" />
            <Link className="tf-topbar-avatar" href="/profile" aria-label={`Open ${displayName}'s profile`}>{initials(displayName)}</Link>
          </div>
        </header>

        <main className="tf-dashboard-content" id="overview">
          {notice && <Alert className="tf-dashboard-alert" variant="destructive"><AlertTitle>Dashboard data needs attention</AlertTitle><AlertDescription>{notice}</AlertDescription></Alert>}
          <section className="tf-welcome-row" aria-labelledby="dashboard-title">
            <div><div className="tf-eyebrow"><Activity aria-hidden="true" /> YOUR WORKSPACE AT A GLANCE</div><h1 id="dashboard-title">Good day, {greetingName}<span>.</span></h1><p>Here’s what’s moving across your workspace today.</p></div>
            <div className="tf-today-chip"><CalendarDays aria-hidden="true" /><span>{new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())}</span></div>
          </section>

          <section className="tf-stat-grid" aria-label="Workspace summary">
            <article className="tf-stat-card"><div className="tf-stat-top"><span>Active projects</span><span className="tf-stat-icon sage"><FolderKanban /></span></div><strong>{activeProjects}</strong><div className="tf-stat-foot"><span>{projects.length} total projects</span><span className="tf-stat-note">In your workspace</span></div></article>
            <article className="tf-stat-card"><div className="tf-stat-top"><span>Tasks completed</span><span className="tf-stat-icon citron"><CheckCircle2 /></span></div><strong>{completedTasks}</strong><div className="tf-stat-foot"><span>{taskTotal ? `${Math.round((completedTasks / taskTotal) * 100)}% of all tasks` : 'No tasks yet'}</span><span className="tf-stat-trend"><Check aria-hidden="true" /> Progress</span></div></article>
            <article className="tf-stat-card"><div className="tf-stat-top"><span>In progress</span><span className="tf-stat-icon blue"><Clock3 /></span></div><strong>{tasks.filter((task) => task.status === 'in_progress').length}</strong><div className="tf-stat-foot"><span>{tasks.filter((task) => task.status === 'in_review').length} awaiting review</span><span className="tf-stat-note">Across all projects</span></div></article>
            <article className="tf-stat-card"><div className="tf-stat-top"><span>Overdue tasks</span><span className="tf-stat-icon clay"><ArrowDownRight /></span></div><strong>{overdueTasks}</strong><div className="tf-stat-foot"><span>{pendingTasks} still open</span><span className={overdueTasks ? 'tf-stat-warning' : 'tf-stat-note'}>{overdueTasks ? 'Needs attention' : 'All caught up'}</span></div></article>
          </section>

          <section className="tf-insights-grid" aria-label="Task progress and deadlines">
            <article className="tf-panel tf-progress-panel">
              <div className="tf-panel-header"><div><span className="tf-panel-overline">WORKLOAD</span><h2>Task progress</h2></div><span className="tf-period-label">All time <ChevronDown aria-hidden="true" /></span></div>
              <div className="tf-progress-summary"><strong>{taskTotal ? `${Math.round((completedTasks / taskTotal) * 100)}%` : '—'}</strong><span>{taskTotal ? `${completedTasks} of ${taskTotal} tasks complete` : 'Tasks will appear as your team gets started'}</span></div>
              <div className="tf-progress-track" role="progressbar" aria-label="Overall task completion" aria-valuenow={taskTotal ? Math.round((completedTasks / taskTotal) * 100) : 0} aria-valuemin={0} aria-valuemax={100}><span style={{ width: `${taskTotal ? Math.round((completedTasks / taskTotal) * 100) : 0}%` }} /></div>
              <div className="tf-status-grid">{statusCounts.map((status) => <div className="tf-status-item" key={status.status}><span className={`tf-status-dot status-${status.status}`} /><span>{status.label}</span><strong>{status.count}</strong></div>)}</div>
            </article>
            <article className="tf-panel tf-deadline-panel" id="deadlines">
              <div className="tf-panel-header"><div><span className="tf-panel-overline">UP NEXT</span><h2>Upcoming deadlines</h2></div><a className="tf-text-link" href="#my-tasks">View tasks <ArrowRight aria-hidden="true" /></a></div>
              {upcomingTasks.length ? <div className="tf-deadline-list">{upcomingTasks.map((task) => <article className="tf-deadline-row" key={task.id}><span className={`tf-deadline-mark priority-${task.priority}`}><CalendarDays aria-hidden="true" /></span><span className="tf-deadline-copy"><strong>{task.title}</strong><small>{projectMap.get(task.project_id) ?? 'Project'} <i /> {readableStatus(task.status)}</small></span><time dateTime={task.due_date ?? undefined}>{task.due_date ? dateFormatter.format(new Date(`${task.due_date}T12:00:00`)) : ''}</time></article>)}</div> : <div className="tf-empty-inline"><span className="tf-empty-icon"><CalendarDays aria-hidden="true" /></span><strong>No upcoming deadlines</strong><p>Tasks with due dates will appear here.</p></div>}
            </article>
          </section>

          <section className="tf-bottom-grid">
            <article className="tf-panel tf-project-panel" id="projects">
              <div className="tf-panel-header"><div><span className="tf-panel-overline">TEAM PORTFOLIO</span><h2>Projects</h2></div><span className="tf-record-count">{projects.length} projects</span></div>
              {projects.length ? <div className="tf-project-table-wrap"><table className="tf-project-table"><thead><tr><th scope="col">Project</th><th scope="col">Status</th><th scope="col">Due date</th><th scope="col"><span className="sr-only">Open project</span></th></tr></thead><tbody>{projects.slice(0, 5).map((project, index) => <tr key={project.id}><td><span className={`tf-project-symbol tf-dot-${index % 3}`}><FolderKanban aria-hidden="true" /></span><Link className="tf-table-project-name" href={`/workspace/projects/${project.id}`}>{project.name}</Link></td><td><span className={`tf-project-status project-${project.status}`}><i />{readableStatus(project.status)}</span></td><td>{project.due_date ? dateFormatter.format(new Date(`${project.due_date}T12:00:00`)) : <span className="tf-muted">No date</span>}</td><td><Link className="tf-row-action" href={`/workspace/projects/${project.id}`} aria-label={`Open ${project.name}`}><ArrowRight /></Link></td></tr>)}</tbody></table></div> : <div className="tf-empty-projects"><span className="tf-empty-icon"><FolderKanban aria-hidden="true" /></span><strong>Your projects start here</strong><p>Once projects are added to this workspace, you’ll see their status and deadlines here.</p></div>}
              <Link className="tf-panel-footer-link" href="/workspace/projects">Browse all projects <ArrowRight aria-hidden="true" /></Link>
            </article>
            <article className="tf-panel tf-activity-panel" id="team">
              <div className="tf-panel-header"><div><span className="tf-panel-overline">THE LATEST</span><h2>Recent activity</h2></div><span className="tf-more-button" aria-hidden="true"><MoreHorizontal /></span></div>
              {activity.length ? <div className="tf-activity-list">{activity.map((item, index) => <div className="tf-activity-row" key={item.id}><span className={`tf-activity-avatar activity-${index % 3}`}><Activity aria-hidden="true" /></span><span className="tf-activity-copy"><strong>{readableStatus(item.action)}</strong><small>{readableStatus(item.entity_type)} activity</small></span><time dateTime={item.created_at}>{timeFormatter.format(new Date(item.created_at))}</time></div>)}</div> : <div className="tf-empty-activity"><span className="tf-empty-icon"><Activity aria-hidden="true" /></span><strong>It’s quiet for now</strong><p>Project and task updates will show up here as your team works.</p></div>}
            </article>
          </section>

          <section className="tf-task-section tf-panel" id="my-tasks" aria-labelledby="tasks-title">
            <div className="tf-panel-header"><div><span className="tf-panel-overline">YOUR WORK QUEUE</span><h2 id="tasks-title">Tasks to keep moving</h2></div><span className="tf-record-count">{filteredTasks.length} tasks</span></div>
            {filteredTasks.length ? <div className="tf-task-list">{filteredTasks.slice(0, 6).map((task) => <article className="tf-task-row" key={task.id}><span className={`tf-task-state task-${task.status}`} aria-hidden="true">{task.status === 'completed' ? <Check /> : <span />}</span><span className="tf-task-copy"><strong>{task.title}</strong><small>{projectMap.get(task.project_id) ?? 'Project'} <i /> {readableStatus(task.status)}</small></span><span className={`tf-priority priority-${task.priority}`}>{readableStatus(task.priority)}</span><time>{task.due_date ? dateFormatter.format(new Date(`${task.due_date}T12:00:00`)) : 'No due date'}</time></article>)}</div> : <div className="tf-empty-task"><span className="tf-empty-icon"><ListTodo aria-hidden="true" /></span><strong>{query ? 'No matching tasks' : 'No tasks to show'}</strong><p>{query ? 'Try a different search term.' : 'Tasks assigned to you will appear in this list.'}</p></div>}
          </section>
          <footer className="tf-dashboard-footer"><span><span className="tf-footer-mark"><Workflow aria-hidden="true" /></span> Thoughtfully made for teams that care.</span><span>TaskFlow <i>·</i> Stage 04</span></footer>
        </main>
      </div>
    </div>
  )
}

