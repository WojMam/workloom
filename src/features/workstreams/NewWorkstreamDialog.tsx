import { useWorkspace } from '@/context/workspace-context'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Plus } from 'lucide-react'
import { useState } from 'react'

export function NewWorkstreamDialog() {
  const { createStream, isBusy } = useWorkspace()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')

  async function onCreate() {
    const t = title.trim()
    if (t.length === 0) {
      return
    }
    await createStream(t)
    setTitle('')
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full" variant="secondary" size="sm">
          <Plus className="h-4 w-4" />
          New workstream
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New workstream</DialogTitle>
          <DialogDescription>
            Creates a JSON stream file, an empty timeline, and matching notes and
            artifacts folders. The stream id is derived from the title.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="ws-title">Title</Label>
          <Input
            id="ws-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. API automation refactor"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                void onCreate()
              }
            }}
          />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button onClick={() => void onCreate()} disabled={isBusy}>
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
