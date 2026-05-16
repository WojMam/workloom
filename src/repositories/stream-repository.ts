import {
  createEmptyWorkstream,
  type WorkstreamData,
} from '@/domain/workstream'
import {
  getOrCreateDirectory,
  readTextFile,
  writeTextFile,
} from '@/lib/fs/file-system'
import { slugify, uniqueSlug } from '@/lib/slugify'

import { WorkspaceRepository } from './workspace-repository'

export class StreamRepository {
  private async streamsDir(
    root: FileSystemDirectoryHandle
  ): Promise<FileSystemDirectoryHandle> {
    return root.getDirectoryHandle(WorkspaceRepository.STREAMS_DIR)
  }

  async listStreamIds(root: FileSystemDirectoryHandle): Promise<string[]> {
    const dir = await this.streamsDir(root)
    const ids: string[] = []
    for await (const [name, handle] of dir.entries()) {
      if (handle.kind === 'file' && name.endsWith('.json')) {
        ids.push(name.replace(/\.json$/i, ''))
      }
    }
    return ids.sort((a, b) => a.localeCompare(b))
  }

  async read(
    root: FileSystemDirectoryHandle,
    id: string
  ): Promise<WorkstreamData | null> {
    try {
      const dir = await this.streamsDir(root)
      const fh = await dir.getFileHandle(`${id}.json`)
      const raw = await readTextFile(fh)
      return JSON.parse(raw) as WorkstreamData
    } catch {
      return null
    }
  }

  async write(
    root: FileSystemDirectoryHandle,
    data: WorkstreamData
  ): Promise<void> {
    const dir = await this.streamsDir(root)
    const fh = await dir.getFileHandle(`${data.id}.json`, { create: true })
    const next: WorkstreamData = {
      ...data,
      updatedAt: new Date().toISOString(),
    }
    await writeTextFile(fh, JSON.stringify(next, null, 2))
  }

  async listAll(
    root: FileSystemDirectoryHandle
  ): Promise<WorkstreamData[]> {
    const ids = await this.listStreamIds(root)
    const items: WorkstreamData[] = []
    for (const id of ids) {
      const ws = await this.read(root, id)
      if (ws) {
        items.push(ws)
      }
    }
    return items
  }

  async create(
    root: FileSystemDirectoryHandle,
    title: string
  ): Promise<WorkstreamData> {
    const ids = new Set(await this.listStreamIds(root))
    const base = slugify(title)
    const id = uniqueSlug(base, (s) => ids.has(s))
    const stream = createEmptyWorkstream(id, title)

    const dir = await this.streamsDir(root)
    const fh = await dir.getFileHandle(`${id}.json`, { create: true })
    await writeTextFile(fh, JSON.stringify(stream, null, 2))

    const notesRoot = await root.getDirectoryHandle(
      WorkspaceRepository.NOTES_DIR
    )
    await getOrCreateDirectory(notesRoot, id)

    const artifactsRoot = await root.getDirectoryHandle(
      WorkspaceRepository.ARTIFACTS_DIR
    )
    await getOrCreateDirectory(artifactsRoot, id)

    return stream
  }
}
