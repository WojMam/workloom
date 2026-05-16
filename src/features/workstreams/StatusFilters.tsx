import { useWorkspace } from '@/context/workspace-context'
import type { WorkstreamStatus } from '@/domain/workstream'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const STATUSES: Array<WorkstreamStatus | 'all'> = [
  'all',
  'active',
  'paused',
  'waiting',
  'done',
  'archived',
]

export function StatusFilters() {
  const { statusFilter, setStatusFilter } = useWorkspace()

  return (
    <div className="flex flex-wrap gap-1.5">
      {STATUSES.map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => setStatusFilter(s)}
          className={cn(
            'rounded-full outline-none transition-colors focus-visible:focus-ring',
            statusFilter === s ? 'ring-2 ring-ring/50' : ''
          )}
        >
          <Badge
            variant={statusFilter === s ? 'default' : 'secondary'}
            className="cursor-pointer capitalize"
          >
            {s}
          </Badge>
        </button>
      ))}
    </div>
  )
}
