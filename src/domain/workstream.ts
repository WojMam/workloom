export type WorkstreamStatus =
  | 'active'
  | 'paused'
  | 'waiting'
  | 'done'
  | 'archived'

export type WorkstreamPriority = 'low' | 'medium' | 'high'

export interface LinkedFileRef {
  /** Path relative to workspace root, POSIX-style */
  path: string
  label?: string
}

export interface WorkstreamData {
  id: string
  title: string
  description: string
  status: WorkstreamStatus
  priority: WorkstreamPriority
  tags: string[]
  currentContext: string
  nextActions: string[]
  linkedFiles: LinkedFileRef[]
  createdAt: string
  updatedAt: string
}

export function createEmptyWorkstream(
  id: string,
  title: string
): WorkstreamData {
  const now = new Date().toISOString()
  return {
    id,
    title,
    description: '',
    status: 'active',
    priority: 'medium',
    tags: [],
    currentContext: '',
    nextActions: [],
    linkedFiles: [],
    createdAt: now,
    updatedAt: now,
  }
}
