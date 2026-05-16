import {
  createEmptyTimeline,
  type TimelineDocument,
  type TimelineEntry,
} from '@/domain/timeline'
import { readTextFile, writeTextFile } from '@/lib/fs/file-system'

import { WorkspaceRepository } from './workspace-repository'

function timelineFileName(streamId: string): string {
  return `${streamId}.timeline.json`
}

export class TimelineRepository {
  private async timelineDir(
    root: FileSystemDirectoryHandle
  ): Promise<FileSystemDirectoryHandle> {
    return root.getDirectoryHandle(WorkspaceRepository.TIMELINE_DIR)
  }

  async read(
    root: FileSystemDirectoryHandle,
    streamId: string
  ): Promise<TimelineDocument> {
    try {
      const dir = await this.timelineDir(root)
      const fh = await dir.getFileHandle(timelineFileName(streamId))
      const raw = await readTextFile(fh)
      return JSON.parse(raw) as TimelineDocument
    } catch {
      return createEmptyTimeline(streamId)
    }
  }

  async write(
    root: FileSystemDirectoryHandle,
    doc: TimelineDocument
  ): Promise<void> {
    const dir = await this.timelineDir(root)
    const fh = await dir.getFileHandle(timelineFileName(doc.streamId), {
      create: true,
    })
    const next: TimelineDocument = {
      ...doc,
      updatedAt: new Date().toISOString(),
    }
    await writeTextFile(fh, JSON.stringify(next, null, 2))
  }

  async appendEntry(
    root: FileSystemDirectoryHandle,
    streamId: string,
    entry: TimelineEntry
  ): Promise<TimelineDocument> {
    const doc = await this.read(root, streamId)
    const next: TimelineDocument = {
      ...doc,
      streamId,
      entries: [...doc.entries, entry],
      updatedAt: new Date().toISOString(),
    }
    await this.write(root, next)
    return next
  }
}
