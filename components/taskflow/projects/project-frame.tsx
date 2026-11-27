import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeft, FolderKanban, LayoutDashboard } from 'lucide-react'
import { BrandMark } from '@/components/taskflow/brand-mark'

export function ProjectFrame({ workspaceName, displayName, email, children }: {
  workspaceName: string
  displayName: string
  email: string
  children: ReactNode
}) {
  return <div className="tf-dashboard-shell">
    <aside className="tf-sidebar" aria-label="Workspace sidebar">
      <div className="tf-sidebar-top">
        <div className="tf-brand-row"><BrandMark /></div>
        <div className="tf-workspace-switcher"><span className="tf-workspace-avatar">{workspaceName.slice(0, 2).toUpperCase()}</span><span className="tf-workspace-copy"><strong>{workspaceName}</strong><small>Workspace</small></span></div>
        <p className="tf-sidebar-label">WORKSPACE</p>
        <nav className="tf-navigation" aria-label="Main navigation">
          <Link className="tf-nav-link" href="/workspace"><LayoutDashboard aria-hidden="true" /><span>Overview</span></Link>
          <Link className="tf-nav-link is-active" href="/workspace/projects" aria-current="page"><FolderKanban aria-hidden="true" /><span>Projects</span></Link>
        </nav>
      </div>
      <div className="tf-sidebar-bottom"><Link className="tf-profile-link" href="/profile"><span className="tf-profile-avatar">{displayName.slice(0, 1).toUpperCase()}</span><span className="tf-workspace-copy"><strong>{displayName}</strong><small>{email}</small></span></Link></div>
    </aside>
    <div className="tf-main-area">
      <header className="tf-topbar"><div className="tf-breadcrumb"><Link href="/workspace">{workspaceName}</Link><span aria-hidden="true">/</span><strong>Projects</strong></div><Link className="tf-project-back" href="/workspace"><ArrowLeft aria-hidden="true" />Back to overview</Link></header>
      {children}
    </div>
  </div>
}
