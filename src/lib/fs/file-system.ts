export function isFileSystemAccessSupported(): boolean {
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window
}

export async function readTextFile(
  fileHandle: FileSystemFileHandle
): Promise<string> {
  const file = await fileHandle.getFile()
  return file.text()
}

export async function writeTextFile(
  fileHandle: FileSystemFileHandle,
  contents: string
): Promise<void> {
  const writable = await fileHandle.createWritable()
  try {
    await writable.write(contents)
  } finally {
    await writable.close()
  }
}

export async function getOrCreateDirectory(
  parent: FileSystemDirectoryHandle,
  name: string
): Promise<FileSystemDirectoryHandle> {
  return parent.getDirectoryHandle(name, { create: true })
}

export async function getOrCreateFile(
  parent: FileSystemDirectoryHandle,
  name: string
): Promise<FileSystemFileHandle> {
  return parent.getFileHandle(name, { create: true })
}

/** Descendant path segments from workspace root; empty array = root. */
export async function getDirectoryBySegments(
  root: FileSystemDirectoryHandle,
  segments: string[],
  options: { create: boolean }
): Promise<FileSystemDirectoryHandle> {
  let current: FileSystemDirectoryHandle = root
  for (const segment of segments) {
    current = await current.getDirectoryHandle(segment, {
      create: options.create,
    })
  }
  return current
}

export async function getFileByRelativePath(
  root: FileSystemDirectoryHandle,
  relativePosixPath: string,
  options: { create: boolean }
): Promise<FileSystemFileHandle> {
  const parts = relativePosixPath.split('/').filter(Boolean)
  if (parts.length === 0) {
    throw new Error('Invalid path')
  }
  const fileName = parts[parts.length - 1]
  if (!fileName) {
    throw new Error('Invalid path')
  }
  const dirParts = parts.slice(0, -1)
  const dir = await getDirectoryBySegments(root, dirParts, options)
  return dir.getFileHandle(fileName, { create: options.create })
}
