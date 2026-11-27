import Link from 'next/link'
import { ArrowRight, CalendarDays, FolderKanban, Plus } from 'lucide-react'
import { ProjectForm, type ProjectFields } from '@/components/taskflow/projects/project-form'

const dateFormatter = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' })

function formatStatus(status: string) {
  return status.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function ProjectList({ projects, canManage }: { projects: ProjectFields[]; canManage: boolean }) {
  return <main className="tf-dashboard-content tf-project-page">
    <section className="tf-welcome-row tf-project-welcome"><div><div className="tf-eyebrow"><FolderKanban aria-hidden="true" /> TEAM PORTFOLIO</div><h1>Projects<span>.</span></h1><p>Plan the work, track progress, and keep every initiative in view.</p></div><div className="tf-project-total">{projects.length}<span>{projects.length === 1 ? 'project' : 'projects'}</span></div></section>
    {canManage && <section className="tf-panel tf-project-create-panel" aria-labelledby="new-project-heading"><div className="tf-project-panel-heading"><span className="tf-project-icon"><Plus aria-hidden="true" /></span><div><h2 id="new-project-heading">Create a project</h2><p>Start with a name. You can add dates and details now or later.</p></div></div><ProjectForm canManage={canManage} /></section>}
    <section className="tf-panel tf-project-list-panel" aria-labelledby="all-projects-heading"><div className="tf-panel-header"><div><span className="tf-panel-overline">YOUR WORKSPACE</span><h2 id="all-projects-heading">All projects</h2></div><span className="tf-record-count">{projects.length} total</span></div>
      {projects.length ? <div className="tf-project-cards">{projects.map((project, index) => <article className="tf-project-card" key={project.id}><span className={`tf-project-symbol tf-dot-${index % 3}`}><FolderKanban aria-hidden="true" /></span><div className="tf-project-card-copy"><Link href={`/workspace/projects/${project.id}`}><strong>{project.name}</strong><ArrowRight aria-hidden="true" /></Link><p>{project.description || 'No description yet.'}</p><div className="tf-project-card-meta"><span className={`tf-project-status project-${project.status}`}><i />{formatStatus(project.status)}</span><span><CalendarDays aria-hidden="true" />{project.due_date ? `Due ${dateFormatter.format(new Date(`${project.due_date}T12:00:00`))}` : 'No due date'}</span></div></div></article>)}</div> : <div className="tf-project-empty"><span className="tf-empty-icon"><FolderKanban aria-hidden="true" /></span><strong>No projects yet</strong><p>Create your first project to give your team a place to organize work.</p>{!canManage && <span>Ask a workspace owner or admin to create the first project.</span>}</div>}
    </section>
  </main>
}
