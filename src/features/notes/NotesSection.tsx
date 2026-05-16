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
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { FileText, Pencil } from 'lucide-react'
import remarkGfm from 'remark-gfm'
import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'

export function NotesSection() {
  const {
    selectedStream,
    notes,
    loadNoteContent,
    saveNoteContent,
    createNote,
  } = useWorkspace()
  const [selectedName, setSelectedName] = useState<string | null>(null)
  const [content, setContent] = useState('')
  const [editMode, setEditMode] = useState(false)
  const [newOpen, setNewOpen] = useState(false)
  const [newSlug, setNewSlug] = useState('note')
  const [newBody, setNewBody] = useState('# Notes\n\n')

  useEffect(() => {
    if (!selectedStream) {
      setSelectedName(null)
      setContent('')
      return
    }
    if (notes.length === 0) {
      setSelectedName(null)
      setContent('')
      return
    }
    setSelectedName((prev) =>
      prev && notes.some((n) => n.name === prev)
        ? prev
        : (notes[0]?.name ?? null)
    )
  }, [notes, selectedStream])

  useEffect(() => {
    if (!selectedName || !selectedStream) {
      setContent('')
      return
    }
    let cancelled = false
    void (async () => {
      const text = await loadNoteContent(selectedName)
      if (!cancelled) {
        setContent(text)
        setEditMode(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [loadNoteContent, selectedName, selectedStream])

  if (!selectedStream) {
    return null
  }

  async function onSaveNote() {
    if (!selectedName) {
      return
    }
    await saveNoteContent(selectedName, content)
    setEditMode(false)
  }

  async function onCreateNote() {
    await createNote(newSlug.trim() || 'note', newBody)
    setNewOpen(false)
    setNewSlug('note')
    setNewBody('# Notes\n\n')
  }

  return (
    <div className="flex h-[38vh] min-h-[220px] shrink-0 flex-col border-t border-border/60 bg-background/20">
      <div className="flex items-center justify-between px-4 py-2">
        <div>
          <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Markdown notes
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Files live under <span className="font-mono">notes/{selectedStream.id}/</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={newOpen} onOpenChange={setNewOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="secondary">
                New note
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New markdown note</DialogTitle>
                <DialogDescription>
                  Creates a dated file. The slug becomes part of the filename.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-2">
                <Label htmlFor="nn-slug">Slug</Label>
                <Input
                  id="nn-slug"
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="research"
                />
                <Label htmlFor="nn-body">Initial content</Label>
                <Textarea
                  id="nn-body"
                  rows={6}
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                />
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setNewOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={() => void onCreateNote()}>Create</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          {selectedName && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditMode((v) => !v)}
            >
              <Pencil className="h-3.5 w-3.5" />
              {editMode ? 'Preview' : 'Edit'}
            </Button>
          )}
        </div>
      </div>
      <div className="flex min-h-0 flex-1 gap-2 px-3 pb-3">
        <ScrollArea className="w-[160px] shrink-0 rounded-md border border-border/60 bg-card/20">
          <ul className="p-1">
            {notes.length === 0 ? (
              <li className="px-2 py-4 text-center text-xs text-muted-foreground">
                No notes yet.
              </li>
            ) : (
              notes.map((n) => (
                <li key={n.name}>
                  <button
                    type="button"
                    onClick={() => setSelectedName(n.name)}
                    className={
                      selectedName === n.name
                        ? 'w-full rounded-md bg-primary/15 px-2 py-1.5 text-left text-xs text-foreground'
                        : 'w-full rounded-md px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-card/50'
                    }
                  >
                    {n.name}
                  </button>
                </li>
              ))
            )}
          </ul>
        </ScrollArea>
        <div className="min-w-0 flex-1 rounded-md border border-border/60 bg-card/10">
          {!selectedName ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-4 text-center text-sm text-muted-foreground">
              <FileText className="h-6 w-6 opacity-60" />
              Create a note to see preview here.
            </div>
          ) : editMode ? (
            <Textarea
              className="h-full min-h-[140px] resize-none border-0 bg-transparent focus-visible:ring-0"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onBlur={() => void onSaveNote()}
              spellCheck={false}
            />
          ) : (
            <ScrollArea className="h-full max-h-[calc(38vh-88px)]">
              <article className="markdown-preview p-4">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {content.length > 0 ? content : '*Empty note*'}
                </ReactMarkdown>
              </article>
            </ScrollArea>
          )}
        </div>
      </div>
    </div>
  )
}
