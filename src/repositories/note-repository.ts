import type { NoteInfo } from '@/domain/note'
import {
  getFileByRelativePath,
  getOrCreateDirectory,
  readTextFile,
  writeTextFile,
} from '@/lib/fs/file-system'

import { WorkspaceRepository } from './workspace-repository'

export class NoteRepository {
  private async notesDirForStream(
    root: FileSystemDirectoryHandle,
    streamId: string
  ): Promise<FileSystemDirectoryHandle> {
    const notes = await root.getDirectoryHandle(
      WorkspaceRepository.NOTES_DIR
    )
    return getOrCreateDirectory(notes, streamId)
  }

  async listNotes(
    root: FileSystemDirectoryHandle,
    streamId: string
  ): Promise<NoteInfo[]> {
    const dir = await this.notesDirForStream(root, streamId)
    const notes: NoteInfo[] = []
    for await (const [name, handle] of dir.entries()) {
      if (handle.kind === 'file' && name.toLowerCase().endsWith('.md')) {
        notes.push({
          name,
          relativePath: `${WorkspaceRepository.NOTES_DIR}/${streamId}/${name}`,
        })
      }
    }
    return notes.sort((a, b) => a.name.localeCompare(b.name))
  }

  async readNote(
    root: FileSystemDirectoryHandle,
    streamId: string,
    fileName: string
  ): Promise<string> {
    const dir = await this.notesDirForStream(root, streamId)
    const fh = await dir.getFileHandle(fileName)
    return readTextFile(fh)
  }

  async writeNote(
    root: FileSystemDirectoryHandle,
    streamId: string,
    fileName: string,
    content: string
  ): Promise<void> {
    const dir = await this.notesDirForStream(root, streamId)
    const fh = await dir.getFileHandle(fileName, { create: true })
    await writeTextFile(fh, content)
  }

  /**
   * Creates a dated markdown note and returns its path relative to workspace root.
   */
  async createDatedNote(
    root: FileSystemDirectoryHandle,
    streamId: string,
    titleSlug: string,
    initialContent: string
  ): Promise<string> {
    const day = new Date().toISOString().slice(0, 10)
    const base = titleSlug.trim().length > 0 ? titleSlug : 'note'
    let fileName = `${day}-${base}.md`
    const dir = await this.notesDirForStream(root, streamId)
    let n = 2
    while (true) {
      try {
        await dir.getFileHandle(fileName)
        fileName = `${day}-${base}-${n}.md`
        n += 1
      } catch {
        break
      }
    }
    await this.writeNote(root, streamId, fileName, initialContent)
    return `${WorkspaceRepository.NOTES_DIR}/${streamId}/${fileName}`
  }

  async readNoteByRelativePath(
    root: FileSystemDirectoryHandle,
    relativePosixPath: string
  ): Promise<string> {
    const fh = await getFileByRelativePath(root, relativePosixPath, {
      create: false,
    })
    return readTextFile(fh)
  }
}
