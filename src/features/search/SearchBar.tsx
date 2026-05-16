import { useWorkspace } from '@/context/workspace-context'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useWorkspace()

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search streams and timeline…"
        className="pl-9"
        aria-label="Search"
      />
    </div>
  )
}
