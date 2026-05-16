import { useWorkspace } from '@/context/workspace-context'
import type { TimelineEntry, TimelineEntryType } from '@/domain/timeline'
import { AddTimelineEntryDialog } from '@/features/timeline/AddTimelineEntryDialog'
import { WorkLogDialog } from '@/features/timeline/WorkLogDialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import {
  CheckCircle2,
  Clock3,
  FileText,
  Link2,
  NotebookPen,
  Scale,
  StickyNote,
} from 'lucide-react'
import { useMemo, useState } from 'react'

function typeIcon(type: TimelineEntryType) {
  switch (type) {
    case 'decision':
      return Scale
    case 'action_done':
      return CheckCircle2
    case 'waiting':
      return Clock3
    case 'work_log':
      return NotebookPen
    case 'file_link':
      return Link2
    case 'note':
    default:
      return StickyNote
  }
}

function formatTime(iso: string): string {
  try {
    const d = new Date(iso)
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function TimelinePanel() {
  const { selectedStream, timeline, addTimelineEntry } = useWorkspace()
  const [addOpen, setAddOpen] = useState(false)
  const [logOpen, setLogOpen] = useState(false)

  const sorted = useMemo(() => {
    if (!timeline) {
      return []
    }
    return [...timeline.entries].sort((a, b) =>
      b.timestamp.localeCompare(a.timestamp)
    )
  }, [timeline])

  if (!selectedStream) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
        <FileText className="h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Select a workstream to see its timeline and notes.
        </p>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-border/60 px-4 py-3">
        <div>
          <h2 className="text-sm font-medium tracking-tight text-foreground">
            Timeline
          </h2>
          <p className="text-xs text-muted-foreground">
            Newest first — your operational memory for this stream.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" onClick={() => setLogOpen(true)}>
            Log work
          </Button>
          <Button size="sm" onClick={() => setAddOpen(true)}>
            Add entry
          </Button>
        </div>
      </div>

      <ScrollArea className="min-h-0 flex-1">
        <div className="space-y-0 px-2 py-3">
          {sorted.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-muted-foreground">
              No entries yet. Log work or add a note when you touch this stream
              again.
            </p>
          ) : (
            sorted.map((e: TimelineEntry, idx) => {
              const Icon = typeIcon(e.type)
              const showSep = idx !== sorted.length - 1
              return (
                <div key={e.id}>
                  <div className="flex gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-card/30">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-background/50 text-primary">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary" className="capitalize">
                          {e.type.replace('_', ' ')}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {formatTime(e.timestamp)}
                        </span>
                        {typeof e.durationMinutes === 'number' && (
                          <span className="text-xs text-muted-foreground">
                            ~{e.durationMinutes}m
                          </span>
                        )}
                      </div>
                      {e.title && e.title.length > 0 && (
                        <p className="text-sm font-medium text-foreground">
                          {e.title}
                        </p>
                      )}
                      <p
                        className={cn(
                          'whitespace-pre-wrap text-sm leading-relaxed',
                          e.title ? 'text-muted-foreground' : 'text-foreground'
                        )}
                      >
                        {e.body}
                      </p>
                      {(e.linkedNoteRelativePath || e.linkedFileRelativePath) && (
                        <p className="font-mono text-xs text-muted-foreground">
                          {e.linkedNoteRelativePath ?? e.linkedFileRelativePath}
                        </p>
                      )}
                    </div>
                  </div>
                  {showSep ? <Separator className="my-1" /> : null}
                </div>
              )
            })
          )}
        </div>
      </ScrollArea>

      <AddTimelineEntryDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onCreate={async ({ type, title, body }) => {
          const entry: TimelineEntry = {
            id: crypto.randomUUID(),
            type,
            timestamp: new Date().toISOString(),
            title: title.length > 0 ? title : undefined,
            body,
          }
          await addTimelineEntry(entry)
        }}
      />

      <WorkLogDialog
        open={logOpen}
        onOpenChange={setLogOpen}
        onCreate={async ({ body, durationMinutes }) => {
          const entry: TimelineEntry = {
            id: crypto.randomUUID(),
            type: 'work_log',
            timestamp: new Date().toISOString(),
            body,
            title: 'Work session',
            durationMinutes,
          }
          await addTimelineEntry(entry)
        }}
      />
    </div>
  )
}
