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

export function WorkLogDialog({
  open,
  onOpenChange,
  onCreate,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreate: (input: { body: string; durationMinutes?: number }) => Promise<void>
}) {
  const [body, setBody] = useState('')
  const [duration, setDuration] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit() {
    const b = body.trim()
    if (b.length === 0) {
      return
    }
    const d = duration.trim()
    let durationMinutes: number | undefined
    if (d.length > 0) {
      const n = Number(d)
      if (!Number.isFinite(n) || n < 0) {
        return
      }
      durationMinutes = Math.round(n)
    }
    setBusy(true)
    try {
      await onCreate({ body: b, durationMinutes })
      setBody('')
      setDuration('')
      onOpenChange(false)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Log work</DialogTitle>
          <DialogDescription>
            A simple journal line — not a timesheet. Optional duration is only
            for your own recall.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <div className="grid gap-2">
            <Label htmlFor="wl-body">What did you work on?</Label>
            <Textarea
              id="wl-body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="e.g. Shaped the timeline schema and smoke-tested writes"
              rows={4}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="wl-dur">Duration in minutes (optional)</Label>
            <Input
              id="wl-dur"
              inputMode="numeric"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="e.g. 45"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => void submit()} disabled={busy}>
            Log
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
