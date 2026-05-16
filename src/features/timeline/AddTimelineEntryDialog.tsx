import type { TimelineEntryType } from '@/domain/timeline'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useState } from 'react'

const ENTRY_TYPES: TimelineEntryType[] = [
  'note',
  'decision',
  'action_done',
  'waiting',
  'work_log',
  'file_link',
]

export function AddTimelineEntryDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (input: {
    type: TimelineEntryType
    title: string
    body: string
  }) => Promise<void>
}) {
  const [type, setType] = useState<TimelineEntryType>('note')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    const b = body.trim()
    if (b.length === 0) {
      return
    }
    setBusy(true)
    try {
      await onCreate({
        type,
        title: title.trim(),
        body: b,
      })
      setTitle('')
      setBody('')
      setType('note')
      onOpenChange(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add timeline entry</DialogTitle>
          <DialogDescription>
            Capture a note, decision, wait state, or lightweight log line. This
            becomes part of the stream&apos;s history on disk.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="tl-type">Type</Label>
            <select
              id="tl-type"
              value={type}
              onChange={(e) => setType(e.target.value as TimelineEntryType)}
              className="h-9 rounded-md border border-input bg-background/40 px-2 text-sm text-foreground focus-visible:focus-ring"
            >
              {ENTRY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t.replace(/_/g, ' ')}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tl-title">Title (optional)</Label>
            <Input
              id="tl-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Short headline"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tl-body">Details</Label>
            <Textarea
              id="tl-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="What happened, what you learned, what changed…"
              rows={5}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} disabled={busy}>
            Add entry
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
