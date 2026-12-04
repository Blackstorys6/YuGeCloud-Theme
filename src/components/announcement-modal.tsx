import { useEffect, useMemo, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { BellRing, ChevronLeft, ChevronRight } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { getNotices } from '@/lib/api/services/knowledge'
import { formatDateTime } from '@/lib/format'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

const STORAGE_KEY = 'yugecloud-read-announcements'

function getReadIds(): number[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(value) ? value.filter((id): id is number => typeof id === 'number') : []
  } catch {
    return []
  }
}

function saveReadIds(ids: number[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // 浏览器存储不可用时不影响公告展示
  }
}

export function AnnouncementModal() {
  const [open, setOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [readIds, setReadIds] = useState<number[]>(getReadIds)

  const noticesQuery = useQuery({
    queryKey: ['support-notices'],
    queryFn: getNotices,
    staleTime: 5 * 60 * 1000,
  })

  const unreadNotices = useMemo(
    () => (noticesQuery.data ?? []).filter((notice) => !readIds.includes(notice.id)),
    [noticesQuery.data, readIds],
  )

  const currentNotice = unreadNotices[currentIndex]

  useEffect(() => {
    if (unreadNotices.length > 0) {
      setCurrentIndex(0)
      setOpen(true)
    }
  }, [unreadNotices.length])

  function markCurrentAsRead() {
    if (!currentNotice) return

    const nextIds = [...new Set([...readIds, currentNotice.id])]
    setReadIds(nextIds)
    saveReadIds(nextIds)

    if (currentIndex < unreadNotices.length - 1) {
      setCurrentIndex(currentIndex + 1)
    } else {
      setOpen(false)
    }
  }

  function closeModal() {
    if (currentNotice) {
      const nextIds = [...new Set([...readIds, currentNotice.id])]
      setReadIds(nextIds)
      saveReadIds(nextIds)
    }
    setOpen(false)
  }

  if (!currentNotice) return null

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (!nextOpen) closeModal()
    }}>
      <DialogContent className='w-[calc(100%-2rem)] max-w-md overflow-hidden rounded-2xl border border-white/60 bg-white/90 p-0 shadow-[0_30px_100px_-25px_rgba(91,72,160,0.35)] backdrop-blur-2xl dark:border-white/10 dark:bg-[#171625]/95 dark:shadow-black/50'>
        <div className='relative overflow-hidden'>
          <div className='pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-violet-400/20 blur-3xl' />
          <div className='pointer-events-none absolute -bottom-24 -left-20 size-56 rounded-full bg-indigo-400/15 blur-3xl' />

          <DialogHeader className='relative border-b border-violet-200/50 px-5 pb-3 pt-5 text-left dark:border-white/10 sm:px-6 sm:pt-6'>
            <div className='mb-2 flex items-center gap-3'>
              <div className='flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/25'>
                <BellRing className='size-5' />
              </div>
              <div className='min-w-0'>
                <DialogTitle className='text-lg font-bold tracking-tight text-slate-900 dark:text-white'>
                  网站公告
                </DialogTitle>
              </div>
            </div>
          </DialogHeader>

          <div className='relative max-h-[45vh] overflow-y-auto px-5 py-4 sm:px-6'>
            <div className='mb-3 flex flex-wrap items-center justify-between gap-2'>
              <span className='rounded-full border border-violet-200/70 bg-violet-50/80 px-3 py-1 text-xs font-medium text-violet-700 dark:border-violet-400/20 dark:bg-violet-400/10 dark:text-violet-300'>
                最新通知
              </span>
              <span className='text-xs text-slate-400'>
                {currentIndex + 1} / {unreadNotices.length}
              </span>
            </div>

            <h3 className='mb-2 break-words text-base font-bold leading-relaxed text-slate-900 dark:text-white'>
              {currentNotice.title}
            </h3>

            {currentNotice.created_at && (
              <p className='mb-3 text-xs text-slate-400'>
                发布时间：{formatDateTime(currentNotice.created_at)}
              </p>
            )}

            <div className='break-words text-sm leading-6 text-slate-600 dark:text-slate-300 [&_h1]:mb-3 [&_h1]:text-xl [&_h1]:font-bold [&_h2]:mb-2 [&_h2]:mt-5 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:font-semibold [&_strong]:font-semibold [&_strong]:text-slate-900 dark:[&_strong]:text-white [&_a]:text-violet-600 [&_a]:underline dark:[&_a]:text-violet-300 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1 [&_blockquote]:my-3 [&_blockquote]:border-l-2 [&_blockquote]:border-violet-400 [&_blockquote]:pl-4 [&_code]:rounded [&_code]:bg-violet-100 [&_code]:px-1 dark:[&_code]:bg-white/10 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-slate-100 [&_pre]:p-4 dark:[&_pre]:bg-white/5'>
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {currentNotice.content || '暂无公告内容。'}
              </ReactMarkdown>
            </div>
          </div>

          <div className='relative flex flex-col gap-2 border-t border-violet-200/50 bg-violet-50/40 px-5 py-3 dark:border-white/10 dark:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-6'>
            <div className='flex items-center gap-2'>
              <Button
                variant='outline'
                size='icon'
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((value) => Math.max(0, value - 1))}
                className='rounded-xl border-violet-200 bg-white/70 dark:border-white/10 dark:bg-white/5'
                aria-label='上一条公告'
              >
                <ChevronLeft className='size-4' />
              </Button>
              <Button
                variant='outline'
                size='icon'
                disabled={currentIndex >= unreadNotices.length - 1}
                onClick={() => setCurrentIndex((value) => Math.min(unreadNotices.length - 1, value + 1))}
                className='rounded-xl border-violet-200 bg-white/70 dark:border-white/10 dark:bg-white/5'
                aria-label='下一条公告'
              >
                <ChevronRight className='size-4' />
              </Button>
              <span className='ml-1 text-xs text-slate-400'>共 {unreadNotices.length} 条未读</span>
            </div>

            <Button
              onClick={markCurrentAsRead}
              className='h-10 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:brightness-110'
            >
              我知道了
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
