import { Suspense } from 'react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { BrandLogo } from '@/components/brand-logo'
import { RouteChunkErrorBoundary } from '@/components/route-chunk-error-boundary'
import { ThemeToggle } from '@/components/theme-toggle'
import { Card, CardContent } from '@/components/ui/card'

function AuthLayoutOutletFallback() {
  return <div className='flex min-h-[320px] items-center justify-center text-sm text-muted-foreground'>页面加载中…</div>
}

export function AuthLayout() {
  const location = useLocation()
  const resetKey = `${location.pathname}${location.search}`

  return (
    <div className='min-h-screen bg-[radial-gradient(ellipse_at_15%_10%,rgba(196,181,253,0.25),transparent_40%),radial-gradient(ellipse_at_85%_85%,rgba(125,211,252,0.18),transparent_38%),linear-gradient(180deg,#faf9ff_0%,#f8fafc_100%)] dark:bg-[radial-gradient(ellipse_at_15%_10%,rgba(109,85,190,0.16),transparent_40%),linear-gradient(180deg,#090d18_0%,#111827_100%)]'>
      <div className='mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-6 sm:px-8'>
        <header className='flex items-center justify-between'>
          <BrandLogo />
          <div className='flex items-center gap-3'>
            <Link
              to='/'
              className='rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            >
              返回首页
            </Link>
            <ThemeToggle />
          </div>
        </header>
        <main className='flex flex-1 items-center justify-center py-10'>
          <Card className='w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white/95 py-0 shadow-[0_25px_80px_-30px_rgba(79,70,229,0.22)] dark:border-slate-800 dark:bg-slate-950/95'>
            <CardContent className='p-7 sm:p-9'>
              <RouteChunkErrorBoundary resetKey={resetKey}>
                <Suspense fallback={<AuthLayoutOutletFallback />}>
                  <Outlet />
                </Suspense>
              </RouteChunkErrorBoundary>
            </CardContent>
          </Card>
        </main>
        <footer className='pb-2 text-center text-xs text-slate-400'>
          © {new Date().getFullYear()} 屿哥云
        </footer>
      </div>
    </div>
  )
}
