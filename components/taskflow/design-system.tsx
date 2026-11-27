'use client'

import { useState } from 'react'
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  CircleHelp,
  Command,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Moon,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Sun,
  Users2,
  Workflow,
} from 'lucide-react'

const navigation = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'My tasks', icon: ListTodo, count: '08' },
  { label: 'Projects', icon: FolderKanban, count: '04' },
  { label: 'Calendar', icon: CalendarDays },
  { label: 'Team', icon: Users2 },
]

const colorTokens = [
  { name: 'Ink', value: '#1C2B28', className: 'swatch-ink' },
  { name: 'Moss', value: '#4C7A67', className: 'swatch-moss' },
  { name: 'Citron', value: '#D6E2A8', className: 'swatch-citron' },
  { name: 'Clay', value: '#C77F62', className: 'swatch-clay' },
  { name: 'Canvas', value: '#F7F8F5', className: 'swatch-canvas' },
]

function BrandMark() {
  return (
    <div className="brand-lockup" aria-label="TaskFlow">
      <span className="brand-icon" aria-hidden="true"><Workflow /></span>
      <span className="brand-name">taskflow<span>.</span></span>
    </div>
  )
}

function Sidebar({ onThemeToggle, isDark }: { onThemeToggle: () => void; isDark: boolean }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <BrandMark />
        <button className="workspace-switcher" type="button" aria-label="Current workspace: Studio North">
          <span className="workspace-avatar">SN</span>
          <span className="workspace-copy"><strong>Studio North</strong><small>Free workspace</small></span>
          <ChevronDown aria-hidden="true" />
        </button>
        <div className="sidebar-label">WORKSPACE</div>
        <nav aria-label="Main navigation" className="sidebar-nav">
          {navigation.map(({ label, icon: Icon, count }, index) => (
            <a key={label} href="#design-system" className={`nav-item${index === 0 ? ' active' : ''}`} aria-current={index === 0 ? 'page' : undefined}>
              <Icon aria-hidden="true" />
              <span>{label}</span>
              {count && <span className="nav-count">{count}</span>}
            </a>
          ))}
        </nav>
        <div className="sidebar-label projects-label">YOUR PROJECTS <button type="button" aria-label="Add a project"><Plus /></button></div>
        <div className="project-link"><i className="project-dot dot-sage" />Studio website</div>
        <div className="project-link"><i className="project-dot dot-blue" />Mobile app</div>
        <div className="project-link"><i className="project-dot dot-peach" />Brand refresh</div>
      </div>
      <div className="sidebar-bottom">
        <button className="sidebar-utility" type="button"><CircleHelp /> Help & support <ArrowRight /></button>
        <button className="profile-button" type="button" aria-label="Profile: Alex Morgan">
          <span className="profile-avatar">AM</span>
          <span className="workspace-copy"><strong>Alex Morgan</strong><small>alex@studionorth.co</small></span>
          <Settings2 aria-hidden="true" />
        </button>
        <button className="theme-switch" type="button" onClick={onThemeToggle} aria-label={`Switch to ${isDark ? 'light' : 'dark'} theme`}>
          {isDark ? <Sun /> : <Moon />}
          <span>{isDark ? 'Switch to light mode' : 'Switch to dark mode'}</span>
          <span className="shortcut">{isDark ? '☼' : '☾'}</span>
        </button>
      </div>
    </aside>
  )
}

function TokenSwatches() {
  return (
    <div className="swatch-grid">
      {colorTokens.map((token) => (
        <div className="swatch-item" key={token.name}>
          <div className={`swatch ${token.className}`} aria-label={`${token.name} color`} />
          <div className="swatch-caption"><strong>{token.name}</strong><span>{token.value}</span></div>
        </div>
      ))}
    </div>
  )
}

function ComponentSpecimens() {
  return (
    <section className="specimen-grid" aria-label="Interface component examples">
      <article className="specimen-card">
        <div className="specimen-heading"><div><span className="eyebrow">INTERACTIVE ELEMENTS</span><h3>Buttons & controls</h3></div><span className="specimen-index">01</span></div>
        <div className="button-row"><button className="button-primary" type="button"><Plus /> New project</button><button className="button-secondary" type="button">Cancel</button><button className="icon-button" type="button" aria-label="Search"><Search /></button></div>
        <div className="control-divider" />
        <div className="search-control"><Search /><span>Search anything...</span><kbd><Command /> K</kbd></div>
        <p className="specimen-note">Confident actions, considered quiet states.</p>
      </article>
      <article className="specimen-card">
        <div className="specimen-heading"><div><span className="eyebrow">STATUS & PROGRESS</span><h3>Project signals</h3></div><span className="specimen-index">02</span></div>
        <div className="status-list">
          <div className="status-row"><span className="status-pill status-active"><i />In progress</span><span className="status-description">Work is moving</span></div>
          <div className="status-row"><span className="status-pill status-review"><i />In review</span><span className="status-description">Needs a second look</span></div>
          <div className="status-row"><span className="status-pill status-done"><Check /><span>Completed</span></span><span className="status-description">Nicely wrapped up</span></div>
        </div>
        <div className="progress-heading"><span>Project progress</span><strong>68%</strong></div>
        <div className="progress-track" role="progressbar" aria-label="Project progress" aria-valuenow={68} aria-valuemin={0} aria-valuemax={100}><span /></div>
      </article>
    </section>
  )
}

function FoundationContent() {
  return (
    <>
      <section className="intro-section" id="design-system">
        <div className="intro-copy"><div className="eyebrow"><Sparkles /> THE TASKFLOW DESIGN SYSTEM</div><h1>Make room for<br /><span>meaningful work.</span></h1><p>A calm, capable workspace for teams doing their best work. Thoughtful by default, flexible when you need it.</p></div>
        <div className="intro-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-center"><Workflow /></div><div className="orbit-node node-one"><CheckCheck /></div><div className="orbit-node node-two"><Activity /></div><div className="orbit-node node-three"><FolderKanban /></div><span className="orbit-caption">GOOD WORK, IN FLOW</span></div>
      </section>
      <section className="foundation-section" aria-labelledby="palette-title">
        <div className="section-heading"><div><span className="eyebrow">01 / COLOR PALETTE</span><h2 id="palette-title">Grounded in clarity.</h2><p>Organic neutrals bring focus. A considered accent gives every action a little momentum.</p></div><span className="section-aside">A quiet foundation<br />for busy minds.</span></div>
        <TokenSwatches />
      </section>
      <section className="foundation-section type-section" aria-labelledby="type-title">
        <div className="section-heading"><div><span className="eyebrow">02 / TYPOGRAPHY</span><h2 id="type-title">Warm, clear, human.</h2><p>Editorial display type meets crisp utility text for a product that feels both personal and precise.</p></div><span className="section-aside">Aa <span>+</span> Aa</span></div>
        <div className="type-sample"><span className="type-label">DISPLAY / 48</span><span className="type-display">Bring the team<br />into focus.</span><span className="type-caption">Geist — Semibold</span></div>
        <div className="type-sample type-body"><span className="type-label">BODY / 15</span><span className="type-paragraph">The best work happens when everyone knows what matters. Keep your projects moving, your team aligned, and your focus where it belongs.</span><span className="type-caption">Geist — Regular</span></div>
      </section>
      <section className="foundation-section components-section" aria-labelledby="components-title">
        <div className="section-heading"><div><span className="eyebrow">03 / UI FOUNDATIONS</span><h2 id="components-title">Every detail, in its place.</h2><p>Reusable patterns designed to feel intuitive from the very first click.</p></div><span className="section-aside">Small things.<br />Working together.</span></div>
        <ComponentSpecimens />
      </section>
      <footer className="page-footer"><span><span className="footer-mark"><Workflow /></span> Thoughtfully made for teams that care.</span><span>TASKFLOW <i>·</i> FOUNDATION 01</span></footer>
    </>
  )
}

export function DesignSystem() {
  const [isDark, setIsDark] = useState(false)

  function toggleTheme() {
    const nextIsDark = !isDark
    document.documentElement.classList.toggle('dark', nextIsDark)
    setIsDark(nextIsDark)
  }

  return (
    <div className="app-shell">
      <Sidebar onThemeToggle={toggleTheme} isDark={isDark} />
      <div className="main-area">
        <header className="topbar"><div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-separator">/</span><strong>Design foundations</strong></div><div className="topbar-actions"><button className="topbar-search" type="button"><Search /><span>Search</span><kbd><Command /> K</kbd></button><button className="notification-button" type="button" aria-label="Notifications, none new"><Bell /></button><span className="topbar-divider" /><span className="topbar-status"><i />All changes saved</span></div></header>
        <main className="main-content"><FoundationContent /></main>
      </div>
    </div>
  )
}
