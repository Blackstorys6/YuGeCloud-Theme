import type { ReactNode } from 'react'
import { Badge } from '@/components/ui/badge'

export function PageHeader({
  badge,
  title,
  description,
  actions,
}: {
  badge: string
  title: string
  description?: string
  actions?: ReactNode
}) {
  return (
    <div className='flex flex-wrap items-end justify-between gap-5 px-5 lg:px-8'>
      <div className='min-w-0 space-y-3'>
        <Badge variant='outline' className='rounded-full border-primary/15 bg-primary/10 px-3 py-1 text-xs font-medium tracking-wide text-primary'>
          {badge}
        </Badge>
        <div>
          <h1 className='text-2xl font-semibold tracking-tight text-foreground sm:text-3xl'>{title}</h1>
          {description ? <p className='mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-[15px]'>{description}</p> : null}
        </div>
      </div>
      {actions ? <div className='flex flex-wrap items-center gap-2.5 [&>*]:rounded-xl'>{actions}</div> : null}
    </div>
  )
}
