import * as React from 'react'

import { cn } from '@/lib/utils'

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'muted'
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium transition-colors',
        variant === 'default' &&
          'border-transparent bg-primary/15 text-primary',
        variant === 'secondary' &&
          'border-transparent bg-card text-muted-foreground ring-1 ring-border',
        variant === 'outline' && 'border-border text-muted-foreground',
        variant === 'muted' &&
          'border-transparent bg-background/60 text-muted-foreground',
        className
      )}
      {...props}
    />
  )
}

export { Badge }
