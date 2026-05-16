import { useWorkspace } from '@/context/workspace-context'
import { NotesSection } from '@/features/notes/NotesSection'
import { SearchBar } from '@/features/search/SearchBar'
import { TimelinePanel } from '@/features/timeline/TimelinePanel'
import { NewWorkstreamDialog } from '@/features/workstreams/NewWorkstreamDialog'
import { StatusFilters } from '@/features/workstreams/StatusFilters'
import { WorkstreamList } from '@/features/workstreams/WorkstreamList'
import { StreamInspector } from '@/features/workstreams/StreamInspector'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { FolderOpen, LogOut } from 'lucide-react'

export function AppShell() {
  const { manifest, closeWorkspace, error } = useWorkspace()

  return (
    <div className="flex h-dvh flex-col bg-background text-foreground">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-primary">
            <FolderOpen className="h-4 w-4" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium tracking-tight">Workloom</span>
            <span className="text-xs text-muted-foreground">
              {manifest?.name ?? 'Local workspace'}
            </span>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={closeWorkspace}>
          <LogOut className="h-4 w-4" />
          Close workspace
        </Button>
      </header>

      {error ? (
        <div
          className="border-b border-destructive/30 bg-destructive/10 px-4 py-2 text-center text-xs text-destructive"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[280px] shrink-0 flex-col border-r border-border panel-surface">
          <div className="space-y-3 p-3">
            <SearchBar />
            <StatusFilters />
            <NewWorkstreamDialog />
          </div>
          <Separator />
          <WorkstreamList />
        </aside>

        <main className="flex min-w-0 flex-1 flex-col border-r border-border">
          <TimelinePanel />
          <Separator />
          <NotesSection />
        </main>

        <aside className="flex w-[320px] shrink-0 flex-col panel-surface">
          <StreamInspector />
        </aside>
      </div>
    </div>
  )
}
