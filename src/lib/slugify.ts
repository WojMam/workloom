const MAX_LEN = 48

export function slugify(input: string): string {
  const base = input
    .trim()
    .toLowerCase()
    .replace(/['"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  const slug = base.slice(0, MAX_LEN).replace(/-+$/g, '')
  return slug.length > 0 ? slug : 'stream'
}

export function uniqueSlug(base: string, isTaken: (slug: string) => boolean): string {
  let candidate = base
  let n = 2
  while (isTaken(candidate)) {
    candidate = `${base}-${n}`
    n += 1
  }
  return candidate
}
