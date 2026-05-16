export type TimelineEntryType =
  | 'note'
  | 'decision'
  | 'action_done'
  | 'waiting'
  | 'work_log'
  | 'file_link'

export interface TimelineEntry {
  id: string
  type: TimelineEntryType
  timestamp: string
  body: string
  title?: string
  /** For work_log entries */
  durationMinutes?: number
  linkedNoteRelativePath?: string
  linkedFileRelativePath?: string
}

export interface TimelineDocument {
  streamId: string
  entries: TimelineEntry[]
  updatedAt: string
}

export function createEmptyTimeline(streamId: string): TimelineDocument {
  const now = new Date().toISOString()
  return {
    streamId,
    entries: [],
    updatedAt: now,
  }
}
