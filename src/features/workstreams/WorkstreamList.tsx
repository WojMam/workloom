import { useWorkspace } from '@/context/workspace-context'
import type { WorkstreamData } from '@/domain/workstream'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { useMemo } from 'react'

function matchesStreamQuery(s: WorkstreamData, q: string): boolean {
  if (q.length === 0) {
    return true
  }
  const hay = [
    s.title,
    s.description,
    s.tags.join(' '),
    s.currentContext,
  ]
    .join('\n')
    .toLowerCase()
  return hay.includes(q)
}

export function WorkstreamList() {
  const {
    streams,
    statusFilter,
    searchQuery,
    selectedStreamId,
    selectStream,
    timelineSearchHits,
  } = useWorkspace()

  const q = searchQuery.trim().toLowerCase()

  const filtered = useMemo(() => {
    return streams.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) {
        return false
      }
      return matchesStreamQuery(s, q)
    })
  }, [streams, statusFilter, q])

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="p-2">
        {timelineSearchHits.length > 0 && q.length > 0 && (
          <div className="mb-3 rounded-md border border-border/60 bg-background/30 p-2">
            <p className="mb-2 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Timeline matches
            </p>
            <ul className="space-y-1.5">
              {timelineSearchHits.map((h) => (
                <li key={`${h.streamId}-${h.entry.id}`}>
                  <button
                    type="button"
                    className="w-full rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-card/80"
                    onClick={() => selectStream(h.streamId)}
                  >
                    <span className="block font-medium text-foreground">
                      {h.streamTitle}
                    </span>
                    <span className="line-clamp-2 text-muted-foreground">
                      {h.entry.title ? `${h.entry.title} — ` : ''}
                      {h.entry.body}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <Separator className="my-3" />
          </div>
        )}

        {filtered.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">
            No workstreams match your filters.
          </p>
        ) : (
          <ul className="space-y-1">
            {filtered.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => selectStream(s.id)}
                  className={cn(
                    'flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-left transition-colors',
                    selectedStreamId === s.id
                      ? 'bg-primary/15 ring-1 ring-primary/30'
                      : 'hover:bg-card/50'
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                      {s.title}
                    </span>
                    <Badge variant="outline" className="shrink-0 capitalize">
                      {s.status}
                    </Badge>
                  </div>
                  {s.description.trim().length > 0 && (
                    <span className="line-clamp-2 text-xs text-muted-foreground">
                      {s.description}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ScrollArea>
  )
}
