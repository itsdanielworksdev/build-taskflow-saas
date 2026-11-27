import { Workflow } from 'lucide-react'

export function BrandMark() {
  return (
    <span className="taskflow-brand" aria-label="TaskFlow">
      <span className="taskflow-brand-icon" aria-hidden="true"><Workflow /></span>
      <span className="taskflow-brand-name">taskflow<span>.</span></span>
    </span>
  )
}
