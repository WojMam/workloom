import type { NoteInfo } from '@/domain/note'
import type { TimelineDocument, TimelineEntry } from '@/domain/timeline'
import type { WorkspaceManifest } from '@/domain/workspace'
import type { WorkstreamData, WorkstreamStatus } from '@/domain/workstream'
import { NoteRepository } from '@/repositories/note-repository'
import { StreamRepository } from '@/repositories/stream-repository'
import { TimelineRepository } from '@/repositories/timeline-repository'
import { WorkspaceRepository } from '@/repositories/workspace-repository'
import { isFileSystemAccessSupported } from '@/lib/fs/file-system'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'
import type { ReactNode } from 'react'

export interface TimelineSearchHit {
  streamId: string
  streamTitle: string
  entry: TimelineEntry
}

interface WorkspaceContextValue {
  root: FileSystemDirectoryHandle | null
  manifest: WorkspaceManifest | null
  streams: WorkstreamData[]
  selectedStreamId: string | null
  selectedStream: WorkstreamData | null
  timeline: TimelineDocument | null
  notes: NoteInfo[]
  statusFilter: WorkstreamStatus | 'all'
  searchQuery: string
  timelineSearchHits: TimelineSearchHit[]
  isBusy: boolean
  error: string | null
  fsSupported: boolean
  setStatusFilter: (v: WorkstreamStatus | 'all') => void
  setSearchQuery: (q: string) => void
  selectStream: (id: string | null) => void
  openWorkspace: () => Promise<void>
  closeWorkspace: () => void
  refreshStreams: () => Promise<void>
  refreshTimeline: () => Promise<void>
  refreshNotes: () => Promise<void>
  createStream: (title: string) => Promise<void>
  saveStream: (next: WorkstreamData) => Promise<void>
  addTimelineEntry: (entry: TimelineEntry) => Promise<void>
  createNote: (titleSlug: string, body: string) => Promise<string | null>
  loadNoteContent: (fileName: string) => Promise<string>
  saveNoteContent: (fileName: string, content: string) => Promise<void>
  linkFileFromPicker: () => Promise<void>
  removeLinkedFile: (path: string) => Promise<void>
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null)

const workspaceRepository = new WorkspaceRepository()
const streamRepository = new StreamRepository()
const timelineRepository = new TimelineRepository()
const noteRepository = new NoteRepository()

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [root, setRoot] = useState<FileSystemDirectoryHandle | null>(null)
  const [manifest, setManifest] = useState<WorkspaceManifest | null>(null)
  const [streams, setStreams] = useState<WorkstreamData[]>([])
  const [selectedStreamId, setSelectedStreamId] = useState<string | null>(null)
  const [timeline, setTimeline] = useState<TimelineDocument | null>(null)
  const [notes, setNotes] = useState<NoteInfo[]>([])
  const [statusFilter, setStatusFilter] = useState<WorkstreamStatus | 'all'>(
    'all'
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [timelineSearchHits, setTimelineSearchHits] = useState<
    TimelineSearchHit[]
  >([])
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fsSupported = useMemo(() => isFileSystemAccessSupported(), [])

  const refreshStreams = useCallback(async () => {
    if (!root) {
      return
    }
    const list = await streamRepository.listAll(root)
    setStreams(list)
  }, [root])

  const refreshTimeline = useCallback(async () => {
    if (!root || !selectedStreamId) {
      setTimeline(null)
      return
    }
    const doc = await timelineRepository.read(root, selectedStreamId)
    setTimeline(doc)
  }, [root, selectedStreamId])

  const refreshNotes = useCallback(async () => {
    if (!root || !selectedStreamId) {
      setNotes([])
      return
    }
    const list = await noteRepository.listNotes(root, selectedStreamId)
    setNotes(list)
  }, [root, selectedStreamId])

  useEffect(() => {
    void refreshTimeline()
  }, [refreshTimeline])

  useEffect(() => {
    void refreshNotes()
  }, [refreshNotes])

  useEffect(() => {
    if (!root) {
      setTimelineSearchHits([])
      return
    }
    const q = searchQuery.trim().toLowerCase()
    if (q.length === 0) {
      setTimelineSearchHits([])
      return
    }
    let cancelled = false
    ;(async () => {
      const hits: TimelineSearchHit[] = []
      for (const s of streams) {
        const doc = await timelineRepository.read(root, s.id)
        for (const entry of doc.entries) {
          const hay = `${entry.title ?? ''} ${entry.body}`.toLowerCase()
          if (hay.includes(q)) {
            hits.push({ streamId: s.id, streamTitle: s.title, entry })
          }
        }
      }
      if (!cancelled) {
        setTimelineSearchHits(hits.slice(0, 40))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [root, searchQuery, streams])

  const openWorkspace = useCallback(async () => {
    setError(null)
    if (!fsSupported) {
      setError(
        'This browser does not support the File System Access API. Try Chromium-based browsers.'
      )
      return
    }
    setIsBusy(true)
    try {
      const handle = await workspaceRepository.pickWorkspaceDirectory()
      if (!handle) {
        return
      }
      const mf = await workspaceRepository.ensureWorkspaceLayout(handle)
      setRoot(handle)
      setManifest(mf)
      const list = await streamRepository.listAll(handle)
      setStreams(list)
      setSelectedStreamId(list[0]?.id ?? null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to open workspace')
    } finally {
      setIsBusy(false)
    }
  }, [fsSupported])

  const closeWorkspace = useCallback(() => {
    setRoot(null)
    setManifest(null)
    setStreams([])
    setSelectedStreamId(null)
    setTimeline(null)
    setNotes([])
    setSearchQuery('')
    setTimelineSearchHits([])
    setError(null)
  }, [])

  const selectStream = useCallback((id: string | null) => {
    setSelectedStreamId(id)
  }, [])

  const selectedStream = useMemo(() => {
    if (!selectedStreamId) {
      return null
    }
    return streams.find((s) => s.id === selectedStreamId) ?? null
  }, [streams, selectedStreamId])

  const createStream = useCallback(
    async (title: string) => {
      if (!root) {
        return
      }
      setIsBusy(true)
      try {
        const created = await streamRepository.create(root, title)
        await refreshStreams()
        setSelectedStreamId(created.id)
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to create stream')
      } finally {
        setIsBusy(false)
      }
    },
    [root, refreshStreams]
  )

  const saveStream = useCallback(
    async (next: WorkstreamData) => {
      if (!root) {
        return
      }
      await streamRepository.write(root, next)
      await refreshStreams()
    },
    [root, refreshStreams]
  )

  const addTimelineEntry = useCallback(
    async (entry: TimelineEntry) => {
      if (!root || !selectedStreamId) {
        return
      }
      const doc = await timelineRepository.appendEntry(
        root,
        selectedStreamId,
        entry
      )
      setTimeline(doc)
    },
    [root, selectedStreamId]
  )

  const createNote = useCallback(
    async (titleSlug: string, body: string) => {
      if (!root || !selectedStreamId) {
        return null
      }
      const path = await noteRepository.createDatedNote(
        root,
        selectedStreamId,
        titleSlug,
        body
      )
      await refreshNotes()
      const entry: TimelineEntry = {
        id: crypto.randomUUID(),
        type: 'note',
        timestamp: new Date().toISOString(),
        body: `Linked note: ${path.split('/').pop() ?? path}`,
        title: 'Note added',
        linkedNoteRelativePath: path,
      }
      await addTimelineEntry(entry)
      return path
    },
    [addTimelineEntry, refreshNotes, root, selectedStreamId]
  )

  const linkFileFromPicker = useCallback(async () => {
    if (!root || !selectedStream) {
      return
    }
    setError(null)
    const fh = await workspaceRepository.pickFileInWorkspace(root)
    if (!fh) {
      return
    }
    const rel = await workspaceRepository.resolveToRelativePath(root, fh)
    if (!rel) {
      setError('Pick a file inside the workspace folder so the path stays portable.')
      return
    }
    const exists = selectedStream.linkedFiles.some((f) => f.path === rel)
    if (exists) {
      return
    }
    const next: WorkstreamData = {
      ...selectedStream,
      linkedFiles: [...selectedStream.linkedFiles, { path: rel }],
    }
    await saveStream(next)
    await addTimelineEntry({
      id: crypto.randomUUID(),
      type: 'file_link',
      timestamp: new Date().toISOString(),
      body: rel,
      title: 'Linked file',
      linkedFileRelativePath: rel,
    })
  }, [addTimelineEntry, root, saveStream, selectedStream])

  const removeLinkedFile = useCallback(
    async (pathToRemove: string) => {
      if (!selectedStream) {
        return
      }
      const next: WorkstreamData = {
        ...selectedStream,
        linkedFiles: selectedStream.linkedFiles.filter(
          (f) => f.path !== pathToRemove
        ),
      }
      await saveStream(next)
    },
    [saveStream, selectedStream]
  )

  const loadNoteContent = useCallback(
    async (fileName: string) => {
      if (!root || !selectedStreamId) {
        return ''
      }
      return noteRepository.readNote(root, selectedStreamId, fileName)
    },
    [root, selectedStreamId]
  )

  const saveNoteContent = useCallback(
    async (fileName: string, content: string) => {
      if (!root || !selectedStreamId) {
        return
      }
      await noteRepository.writeNote(root, selectedStreamId, fileName, content)
      await refreshNotes()
    },
    [refreshNotes, root, selectedStreamId]
  )

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      root,
      manifest,
      streams,
      selectedStreamId,
      selectedStream,
      timeline,
      notes,
      statusFilter,
      searchQuery,
      timelineSearchHits,
      isBusy,
      error,
      fsSupported,
      setStatusFilter,
      setSearchQuery,
      selectStream,
      openWorkspace,
      closeWorkspace,
      refreshStreams,
      refreshTimeline,
      refreshNotes,
      createStream,
      saveStream,
      addTimelineEntry,
      createNote,
      loadNoteContent,
      saveNoteContent,
      linkFileFromPicker,
      removeLinkedFile,
    }),
    [
      root,
      manifest,
      streams,
      selectedStreamId,
      selectedStream,
      timeline,
      notes,
      statusFilter,
      searchQuery,
      timelineSearchHits,
      isBusy,
      error,
      fsSupported,
      selectStream,
      openWorkspace,
      closeWorkspace,
      refreshStreams,
      refreshTimeline,
      refreshNotes,
      createStream,
      saveStream,
      addTimelineEntry,
      createNote,
      loadNoteContent,
      saveNoteContent,
      linkFileFromPicker,
      removeLinkedFile,
    ]
  )

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  )
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext)
  if (!ctx) {
    throw new Error('useWorkspace must be used within WorkspaceProvider')
  }
  return ctx
}
