import Link from 'next/link'
import { ArrowLeft, CalendarDays, CheckCircle2, Circle, Clock3, FolderKanban, ListTodo } from 'lucide-react'
import { DeleteProjectForm, ProjectForm, type ProjectFields } from '@/components/taskflow/projects/project-form'

type ProjectTask = { id: string; title: string; status: string; priority: string; due_date: string | null }

const dateFormatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })

function readableStatus(status: string) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function ProjectDetail({ project, tasks, canManage }: { project: ProjectFields; tasks: ProjectTask[]; canManage: boolean }) {
  const completedTasks = tasks.filter((task) => task.status === 'completed').length
  return <main className="tf-dashboard-content tf-project-page">
    <Link className="tf-project-mobile-back" href="/workspace/projects"><ArrowLeft aria-hidden="true" />All projects</Link>
    <section className="tf-welcome-row tf-project-welcome"><div><div className="tf-eyebrow"><FolderKanban aria-hidden="true" /> PROJECT OVERVIEW</div><h1>{project.name}<span>.</span></h1><p>{project.description || 'A shared space for your team to plan and deliver work.'}</p></div><span className={`tf-project-status project-${project.status}`}><i />{readableStatus(project.status)}</span></section>
    <section className="tf-project-metrics" aria-label="Project summary">
      <article className="tf-panel tf-project-metric"><span className="tf-project-metric-icon"><ListTodo aria-hidden="true" /></span><span>Tasks in this view</span><strong>{tasks.length}</strong></article>
      <article className="tf-panel tf-project-metric"><span className="tf-project-metric-icon"><CheckCircle2 aria-hidden="true" /></span><span>Completed</span><strong>{completedTasks}</strong></article>
      <article className="tf-panel tf-project-metric"><span className="tf-project-metric-icon"><Clock3 aria-hidden="true" /></span><span>In progress</span><strong>{tasks.filter((task) => task.status === 'in_progress').length}</strong></article>
      <article className="tf-panel tf-project-metric"><span className="tf-project-metric-icon"><CalendarDays aria-hidden="true" /></span><span>Due date</span><strong className="tf-project-due-date">{project.due_date ? dateFormatter.format(new Date(`${project.due_date}T12:00:00`)) : 'Not set'}</strong></article>
    </section>
    <section className="tf-project-detail-grid">
      <article className="tf-panel tf-project-detail-panel"><div className="tf-panel-header"><div><span className="tf-panel-overline">PROJECT WORK</span><h2>Recent tasks</h2></div><span className="tf-record-count">{tasks.length} shown</span></div>
        {tasks.length ? <ul className="tf-project-task-list">{tasks.map((task) => <li className="tf-project-task" key={task.id}><span className={`tf-task-state task-${task.status}`} aria-hidden="true">{task.status === 'completed' ? <CheckCircle2 /> : <Circle />}</span><span className="tf-task-copy"><strong>{task.title}</strong><small>{readableStatus(task.status)} <i /> {readableStatus(task.priority)}</small></span><time>{task.due_date ? dateFormatter.format(new Date(`${task.due_date}T12:00:00`)) : 'No due date'}</time></li>)}</ul> : <div className="tf-project-empty"><span className="tf-empty-icon"><ListTodo aria-hidden="true" /></span><strong>No tasks in this project yet</strong><p>Tasks linked to this project will appear here.</p></div>}
      </article>
      <aside className="tf-panel tf-project-edit-panel"><div className="tf-panel-header"><div><span className="tf-panel-overline">PROJECT SETTINGS</span><h2>Details</h2></div></div><div className="tf-project-date-summary"><span><CalendarDays aria-hidden="true" /> Start date</span><strong>{project.start_date ? dateFormatter.format(new Date(`${project.start_date}T12:00:00`)) : 'Not set'}</strong></div><div className="tf-project-date-summary"><span><CalendarDays aria-hidden="true" /> Due date</span><strong>{project.due_date ? dateFormatter.format(new Date(`${project.due_date}T12:00:00`)) : 'Not set'}</strong></div>{canManage ? <><div className="tf-project-settings-divider" /><ProjectForm project={project} canManage={canManage} /><div className="tf-project-danger-zone"><div><strong>Delete this project</strong><p>Projects with tasks can’t be deleted.</p></div><DeleteProjectForm project={project} /></div></> : <p className="tf-project-permission">Project details can be changed by workspace owners and admins.</p>}</aside>
    </section>
    <footer className="tf-dashboard-footer"><Link href="/workspace/projects"><ArrowLeft aria-hidden="true" /> Back to all projects</Link><span>TaskFlow <i>·</i> Project workspace</span></footer>
  </main>
}
