import { appConfig } from '@/lib/config'

export function BrandLogo() {
  return (
    <div className='flex min-w-0 items-center gap-3'>
      <img
        src='/logo.png'
        alt={`${appConfig.appName} Logo`}
        className='size-11 shrink-0 rounded-2xl object-contain'
      />
      <div className='min-w-0'>
        <div className='truncate font-semibold tracking-tight'>{appConfig.appName}</div>
      </div>
    </div>
  )
}
