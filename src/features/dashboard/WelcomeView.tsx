import { useWorkspace } from '@/context/workspace-context'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { FolderOpen } from 'lucide-react'

export function WelcomeView() {
  const { openWorkspace, isBusy, error, fsSupported } = useWorkspace()

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md border-border/80 bg-card/60 shadow-none">
        <CardHeader className="space-y-1">
          <CardTitle className="text-xl tracking-tight">Workloom</CardTitle>
          <CardDescription className="text-muted-foreground">
            A calm, file-based cockpit for technical workstreams. Open a folder
            to begin; everything stays on disk as JSON and Markdown.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!fsSupported && (
            <p className="text-sm text-destructive">
              Your browser does not expose the File System Access API. Use a
              recent Chromium-based browser for full offline folder access.
            </p>
          )}
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button
            className="w-full"
            size="lg"
            onClick={() => void openWorkspace()}
            disabled={isBusy || !fsSupported}
          >
            <FolderOpen className="h-4 w-4" />
            Open workspace folder
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            Grant read/write access once. Workloom writes `workspace.json`,
            `streams/`, `timeline/`, `notes/`, and `artifacts/` — all plain
            text you can version or sync yourself.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
