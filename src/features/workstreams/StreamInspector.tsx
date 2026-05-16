import { useWorkspace } from '@/context/workspace-context'
import type { WorkstreamData, WorkstreamPriority, WorkstreamStatus } from '@/domain/workstream'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Link2, PanelRight, X } from 'lucide-react'
import { useEffect, useState } from 'react'

const STATUSES: WorkstreamStatus[] = [
  'active',
  'paused',
  'waiting',
  'done',
  'archived',
]

const PRIORITIES: WorkstreamPriority[] = ['low', 'medium', 'high']

export function StreamInspector() {
  const {
    selectedStream,
    saveStream,
    linkFileFromPicker,
    removeLinkedFile,
  } = useWorkspace()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<WorkstreamStatus>('active')
  const [priority, setPriority] = useState<WorkstreamPriority>('medium')
  const [tagsText, setTagsText] = useState('')
  const [context, setContext] = useState('')
  const [nextText, setNextText] = useState('')

  useEffect(() => {
    if (!selectedStream) {
      setTitle('')
      setDescription('')
      setStatus('active')
      setPriority('medium')
      setTagsText('')
      setContext('')
      setNextText('')
      return
    }
    setTitle(selectedStream.title)
    setDescription(selectedStream.description)
    setStatus(selectedStream.status)
    setPriority(selectedStream.priority)
    setTagsText(selectedStream.tags.join(', '))
    setContext(selectedStream.currentContext)
    setNextText(selectedStream.nextActions.join('\n'))
  }, [selectedStream])

  if (!selectedStream) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted-foreground">
        <PanelRight className="h-7 w-7 opacity-60" />
        Pick a workstream to edit context, next actions, and links.
      </div>
    )
  }

  function buildPatch(
    partial: Partial<WorkstreamData>
  ): WorkstreamData {
    return { ...selectedStream, ...partial } as WorkstreamData
  }

  async function persist(partial: Partial<WorkstreamData>) {
    await saveStream(buildPatch(partial))
  }

  return (
    <ScrollArea className="min-h-0 flex-1">
      <div className="space-y-4 p-4">
        <div className="space-y-1">
          <Label htmlFor="in-title">Title</Label>
          <Input
            id="in-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => {
              const t = title.trim()
              if (t.length > 0 && t !== selectedStream.title) {
                void persist({ title: t })
              }
            }}
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="in-desc">Description</Label>
          <Textarea
            id="in-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={() => {
              if (description !== selectedStream.description) {
                void persist({ description })
              }
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label htmlFor="in-status">Status</Label>
            <select
              id="in-status"
              value={status}
              onChange={(e) => {
                const v = e.target.value as WorkstreamStatus
                setStatus(v)
                void persist({ status: v })
              }}
              className="h-9 w-full rounded-md border border-input bg-background/40 px-2 text-sm focus-visible:focus-ring"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <Label htmlFor="in-pri">Priority</Label>
            <select
              id="in-pri"
              value={priority}
              onChange={(e) => {
                const v = e.target.value as WorkstreamPriority
                setPriority(v)
                void persist({ priority: v })
              }}
              className="h-9 w-full rounded-md border border-input bg-background/40 px-2 text-sm focus-visible:focus-ring"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1">
          <Label htmlFor="in-tags">Tags (comma-separated)</Label>
          <Input
            id="in-tags"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            onBlur={() => {
              const tags = tagsText
                .split(',')
                .map((t) => t.trim())
                .filter(Boolean)
              const prev = selectedStream.tags.join(',')
              const next = tags.join(',')
              if (prev !== next) {
                void persist({ tags })
              }
            }}
          />
        </div>

        <Separator />

        <div className="space-y-1">
          <Label htmlFor="in-ctx">Current context</Label>
          <Textarea
            id="in-ctx"
            rows={6}
            value={context}
            onChange={(e) => setContext(e.target.value)}
            onBlur={() => {
              if (context !== selectedStream.currentContext) {
                void persist({ currentContext: context })
              }
            }}
            placeholder="Where you left off, key constraints, open questions…"
          />
        </div>

        <div className="space-y-1">
          <Label htmlFor="in-next">Next actions (one per line)</Label>
          <Textarea
            id="in-next"
            rows={5}
            value={nextText}
            onChange={(e) => setNextText(e.target.value)}
            onBlur={() => {
              const nextActions = nextText
                .split('\n')
                .map((l) => l.trim())
                .filter(Boolean)
              const same =
                nextActions.length === selectedStream.nextActions.length &&
                nextActions.every(
                  (a, i) => a === selectedStream.nextActions[i]
                )
              if (!same) {
                void persist({ nextActions })
              }
            }}
            placeholder="Small, concrete steps — not a backlog."
          />
        </div>

        <Separator />

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Linked files</Label>
            <Button size="sm" variant="secondary" onClick={() => void linkFileFromPicker()}>
              <Link2 className="h-3.5 w-3.5" />
              Link file
            </Button>
          </div>
          <p className="text-[11px] leading-snug text-muted-foreground">
            Files must live inside the workspace folder so paths stay portable.
          </p>
          <ul className="space-y-1.5">
            {selectedStream.linkedFiles.length === 0 ? (
              <li className="text-xs text-muted-foreground">No linked files.</li>
            ) : (
              selectedStream.linkedFiles.map((f) => (
                <li
                  key={f.path}
                  className="flex items-start justify-between gap-2 rounded-md border border-border/50 bg-background/30 px-2 py-1.5"
                >
                  <div className="min-w-0">
                    {f.label && (
                      <span className="block text-xs font-medium text-foreground">
                        {f.label}
                      </span>
                    )}
                    <span className="break-all font-mono text-[11px] text-muted-foreground">
                      {f.path}
                    </span>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 shrink-0"
                    onClick={() => void removeLinkedFile(f.path)}
                    aria-label="Remove link"
                  >
                    <X className="h-3.5 w-3.5" />
                  </Button>
                </li>
              ))
            )}
          </ul>
        </div>

        <div className="flex flex-wrap gap-1 pt-1">
          {selectedStream.tags.map((t) => (
            <Badge key={t} variant="muted">
              {t}
            </Badge>
          ))}
        </div>
      </div>
    </ScrollArea>
  )
}
