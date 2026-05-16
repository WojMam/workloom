import {
  createDefaultManifest,
  type WorkspaceManifest,
  WORKSPACE_VERSION,
} from '@/domain/workspace'
import {
  getOrCreateDirectory,
  getOrCreateFile,
  readTextFile,
  writeTextFile,
} from '@/lib/fs/file-system'

const MANIFEST_FILE = 'workspace.json'
const DIR_STREAMS = 'streams'
const DIR_TIMELINE = 'timeline'
const DIR_NOTES = 'notes'
const DIR_ARTIFACTS = 'artifacts'

export class WorkspaceRepository {
  static readonly STREAMS_DIR = DIR_STREAMS
  static readonly TIMELINE_DIR = DIR_TIMELINE
  static readonly NOTES_DIR = DIR_NOTES
  static readonly ARTIFACTS_DIR = DIR_ARTIFACTS

  async pickWorkspaceDirectory(): Promise<FileSystemDirectoryHandle | null> {
    try {
      return await window.showDirectoryPicker({ mode: 'readwrite' })
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        return null
      }
      throw e
    }
  }

  async pickFileInWorkspace(
    workspaceRoot: FileSystemDirectoryHandle
  ): Promise<FileSystemFileHandle | null> {
    try {
      const [handle] = await window.showOpenFilePicker({
        multiple: false,
        startIn: workspaceRoot,
      })
      return handle ?? null
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') {
        return null
      }
      throw e
    }
  }

  /**
   * Resolves a picked file handle to a path relative to the workspace root.
   * Returns null if the file is not under the workspace.
   */
  async resolveToRelativePath(
    workspaceRoot: FileSystemDirectoryHandle,
    fileHandle: FileSystemFileHandle
  ): Promise<string | null> {
    const resolved = await workspaceRoot.resolve(fileHandle)
    if (!resolved || resolved.length === 0) {
      return null
    }
    return resolved.join('/')
  }

  async ensureWorkspaceLayout(
    root: FileSystemDirectoryHandle
  ): Promise<WorkspaceManifest> {
    await getOrCreateDirectory(root, DIR_STREAMS)
    await getOrCreateDirectory(root, DIR_TIMELINE)
    await getOrCreateDirectory(root, DIR_NOTES)
    await getOrCreateDirectory(root, DIR_ARTIFACTS)

    let manifest: WorkspaceManifest
    try {
      const fh = await root.getFileHandle(MANIFEST_FILE)
      const raw = await readTextFile(fh)
      manifest = JSON.parse(raw) as WorkspaceManifest
      if (manifest.version !== WORKSPACE_VERSION) {
        manifest = {
          ...manifest,
          version: WORKSPACE_VERSION,
          updatedAt: new Date().toISOString(),
        }
        await this.writeManifest(root, manifest)
      }
    } catch {
      manifest = createDefaultManifest(root.name)
      await this.writeManifest(root, manifest)
    }

    return manifest
  }

  async readManifest(root: FileSystemDirectoryHandle): Promise<WorkspaceManifest> {
    const fh = await root.getFileHandle(MANIFEST_FILE)
    const raw = await readTextFile(fh)
    return JSON.parse(raw) as WorkspaceManifest
  }

  async writeManifest(
    root: FileSystemDirectoryHandle,
    manifest: WorkspaceManifest
  ): Promise<void> {
    const updated: WorkspaceManifest = {
      ...manifest,
      updatedAt: new Date().toISOString(),
    }
    const fh = await getOrCreateFile(root, MANIFEST_FILE)
    await writeTextFile(fh, JSON.stringify(updated, null, 2))
  }
}
