export const WORKSPACE_VERSION = 1 as const

export interface WorkspaceManifest {
  name: string
  version: typeof WORKSPACE_VERSION
  updatedAt: string
}

export function createDefaultManifest(name: string): WorkspaceManifest {
  const now = new Date().toISOString()
  return {
    name,
    version: WORKSPACE_VERSION,
    updatedAt: now,
  }
}
