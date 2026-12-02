import { useEffect, useMemo, useState } from 'react'
import QRCode from 'qrcode'
import {
  IconChevronDown,
  IconDeviceDesktop,
  IconDownload,
  IconExternalLink,
  IconQrcode,
  IconLink,
  IconCopy,
} from '@tabler/icons-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAuth } from '@/features/auth/auth-context'
import { copyText } from '@/lib/clipboard'
import { appConfig } from '@/lib/config'

type DeviceType = 'desktop' | 'mobile'
type DesktopPlatform = 'windows' | 'mac-intel' | 'mac-apple-silicon'
type MobilePlatform = 'ios' | 'android'
type PlatformFilter = DesktopPlatform | MobilePlatform

type ClientDownloadOption = {
  label: string
  href: string
}

type ClientItem = {
  name: string
  platform: string
  icon?: typeof IconDeviceDesktop
  image?: string
  summary: string
  primary: string
  link: string
  downloads?: ClientDownloadOption[]
  docs?: string
  badges?: string[]
  supportsScheme?: boolean
  schemeLabel?: string
  schemeBuilder?: (url: string) => string
  importHint: string
  compatibilityNote?: string
  deviceTypes: DeviceType[]
  platforms: PlatformFilter[]
}

const desktopPlatformLabels: Record<DesktopPlatform, string> = {
  windows: 'Windows',
  'mac-intel': 'Mac (Intel)',
  'mac-apple-silicon': 'Mac (Apple Silicon)',
}

const mobilePlatformLabels: Record<MobilePlatform, string> = {
  ios: 'iOS',
  android: 'Android',
}

const v2rayNDownloads: ClientDownloadOption[] = [
  {
    label: 'Windows',
    href: appConfig.downloads.v2rayN.windows,
  },
  {
    label: 'Mac Intel 芯片',
    href: appConfig.downloads.v2rayN.macIntel,
  },
  {
    label: 'Mac M 芯片',
    href: appConfig.downloads.v2rayN.macAppleSilicon,
  },
]

const clashDownloads: ClientDownloadOption[] = [
  {
    label: 'Windows',
    href: appConfig.downloads.clash.windows,
  },
  {
    label: 'Mac Intel 芯片',
    href: appConfig.downloads.clash.macIntel,
  },
  {
    label: 'Mac M 芯片',
    href: appConfig.downloads.clash.macAppleSilicon,
  },
]

const badgeClassMap: Record<string, string> = {
  '推荐使用': 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  推荐: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
  iOS: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
  'Mac (Apple Silicon)': 'border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300',
  Android: 'border-lime-200 bg-lime-50 text-lime-700 dark:border-lime-500/30 dark:bg-lime-500/10 dark:text-lime-300',
}

const clients: ClientItem[] = [
  {
    name: 'v2rayN',
    platform: 'Windows / macOS',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/original/landscape/20260410-a5535cd1.avif',
    summary: '支持 Windows 与 macOS，适合希望按设备架构分别下载的用户。',
    primary: '选择版本下载',
    link: 'https://github.com/2dust/v2rayN/releases',
    downloads: v2rayNDownloads,
    docs: '/knowledge#v2rayn',
    badges: ['推荐'],
    importHint: '下载按钮已按 Windows、Mac Intel、Mac M 芯片区分，可直接选择对应版本。',
    deviceTypes: ['desktop'],
    platforms: ['windows', 'mac-intel', 'mac-apple-silicon'],
  },
  {
    name: 'Clash',
    platform: 'Windows / macOS',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/landscape/webp/20260410-cdfbe690.webp',
    summary: '适合作为主力桌面客户端，支持配置切换与规则分流。',
    primary: '选择版本下载',
    link: 'https://github.com/MetaCubeX/mihomo/releases',
    downloads: clashDownloads,
    docs: '/knowledge#clash-meta',
    supportsScheme: true,
    schemeLabel: '快速导入配置',
    schemeBuilder: (url) => `clash://install-config?url=${encodeURIComponent(url)}&name=${encodeURIComponent(`${appConfig.appName}订阅`)}`,
    importHint: '已支持 Clash Scheme，可快速拉起并导入配置。',
    deviceTypes: ['desktop'],
    platforms: ['windows', 'mac-intel', 'mac-apple-silicon'],
  },
  {
    name: 'Shadowrocket',
    platform: 'iOS',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/original/landscape/20260410-21f67e37.webp',
    summary: '适合 iPhone 与 iPad 使用，支持订阅导入和分流规则。',
    primary: '前往下载',
    link: 'https://apps.apple.com/us/app/shadowrocket/id932747118',
    docs: '/knowledge#shadowrocket',
    badges: ['推荐', 'iOS', 'Mac (Apple Silicon)'],
    supportsScheme: true,
    schemeBuilder: (url) => `shadowrocket://add/sub://${btoa(url)}`,
    importHint: '支持 Shadowrocket 一键导入，也可以通过二维码扫码添加。',
    compatibilityNote: 'Apple Silicon Mac 可直接运行对应 iOS 客户端。',
    deviceTypes: ['desktop', 'mobile'],
    platforms: ['ios', 'mac-apple-silicon'],
  },
  {
    name: 'Stash',
    platform: 'iOS',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/original/landscape/20260410-6a72b2b5.webp',
    summary: '适合偏好规则组与策略分流的 iPhone / iPad 用户，界面现代，配置能力强。',
    primary: '前往下载',
    link: 'https://apps.apple.com/us/app/stash-rule-based-proxy/id1596063349',
    docs: '/knowledge#stash',
    badges: ['iOS', 'Mac (Apple Silicon)'],
    supportsScheme: true,
    schemeBuilder: (url) => `stash://install-config?url=${encodeURIComponent(url)}`,
    importHint: '支持 Stash 一键导入。',
    compatibilityNote: 'Apple Silicon Mac 可直接运行对应 iOS 客户端。',
    deviceTypes: ['desktop', 'mobile'],
    platforms: ['ios', 'mac-apple-silicon'],
  },
  {
    name: 'Quantumult X',
    platform: 'iOS',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/original/landscape/20260410-26167905.webp',
    summary: '适合需要策略分流、自定义规则和脚本能力的 iOS 用户。',
    primary: '前往下载',
    link: 'https://apps.apple.com/us/app/quantumult-x/id1443988620',
    docs: '/knowledge#quantumult-x',
    badges: ['iOS', 'Mac (Apple Silicon)'],
    supportsScheme: true,
    schemeBuilder: (url) => `quantumult-x:///update-resource?remote-resource=${encodeURIComponent(url)}`,
    importHint: '支持 Quantumult X 一键导入，失败时可复制订阅后手动添加资源。',
    compatibilityNote: 'Apple Silicon Mac 可直接运行对应 iOS 客户端。',
    deviceTypes: ['desktop', 'mobile'],
    platforms: ['ios', 'mac-apple-silicon'],
  },
  {
    name: 'Surge',
    platform: 'iOS / macOS',
    image: 'https://pub-56954302827c4850ac0f10fdb853206b.r2.dev/original/landscape/20260410-88fbe0bc.webp',
    summary: '适合需要高级分流、脚本与策略控制的 Apple 用户。',
    primary: '前往下载',
    link: 'https://apps.apple.com/us/app/surge-5/id1442620678',
    docs: '/knowledge#surge',
    badges: ['iOS', 'Mac (Apple Silicon)'],
    supportsScheme: true,
    schemeBuilder: (url) => `surge:///install-config?url=${encodeURIComponent(url)}`,
    importHint: '支持 Surge 一键导入。',
    compatibilityNote: '仅在 Apple Silicon Mac 下归入桌面端筛选结果。',
    deviceTypes: ['desktop', 'mobile'],
    platforms: ['ios', 'mac-apple-silicon'],
  },
  {
    name: '屿哥云 App',
    platform: 'Android',
    image: '/logo.png',
    summary: '屿哥云官方安卓版，下载安装后即可使用网站账号登录。',
    primary: '下载安卓版',
    link: 'https://hk.yugenb.dpdns.org:8444/app-updates/releases/android/app-1.2.1+11.apk',
    badges: ['推荐使用', 'Android'],
    importHint: '下载并安装后，直接打开屿哥云 App，使用网站账号登录即可，无需手动导入订阅。',
    deviceTypes: ['mobile'],
    platforms: ['android'],
  },
]

export function ClientsPage() {
  const { subscribe } = useAuth()
  const subscribeUrl = subscribe?.subscribe_url ?? 'https://example.com/sub/demo-token'
  const [qrOpen, setQrOpen] = useState(false)
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [qrLoading, setQrLoading] = useState(false)
  const [activeClient, setActiveClient] = useState<string | null>(null)
  const [deviceType, setDeviceType] = useState<DeviceType>('desktop')
  const [platformFilter, setPlatformFilter] = useState<PlatformFilter>('windows')

  const platformOptions = useMemo(() => {
    if (deviceType === 'desktop') {
      return [
        { value: 'windows' as const, label: desktopPlatformLabels.windows },
        { value: 'mac-intel' as const, label: desktopPlatformLabels['mac-intel'] },
        { value: 'mac-apple-silicon' as const, label: desktopPlatformLabels['mac-apple-silicon'] },
      ]
    }

    return [
      { value: 'ios' as const, label: mobilePlatformLabels.ios },
      { value: 'android' as const, label: mobilePlatformLabels.android },
    ]
  }, [deviceType])

  const filteredClients = useMemo(
    () => clients.filter((client) => client.deviceTypes.includes(deviceType) && client.platforms.includes(platformFilter)),
    [deviceType, platformFilter],
  )

  const currentFilterDescription = useMemo(() => {
    if (deviceType === 'desktop' && platformFilter === 'mac-apple-silicon') {
      return '显示 Apple Silicon 可用客户端。'
    }

    if (deviceType === 'desktop') {
      return `${desktopPlatformLabels[platformFilter as DesktopPlatform]} 客户端`
    }

    return `${mobilePlatformLabels[platformFilter as MobilePlatform]} 客户端`
  }, [deviceType, platformFilter])

  useEffect(() => {
    if (deviceType === 'desktop' && !['windows', 'mac-intel', 'mac-apple-silicon'].includes(platformFilter)) {
      setPlatformFilter('windows')
    }

    if (deviceType === 'mobile' && !['ios', 'android'].includes(platformFilter)) {
      setPlatformFilter('ios')
    }
  }, [deviceType, platformFilter])



  useEffect(() => {
    if (!qrOpen) return
    let mounted = true
    setQrLoading(true)
    const isDark = document.documentElement.classList.contains('dark')
    QRCode.toDataURL(subscribeUrl, {
      margin: 1,
      width: 320,
      color: {
        dark: isDark ? '#eef2ff' : '#111827',
        light: isDark ? '#0f172a' : '#ffffff',
      },
    })
      .then((url: string) => {
        if (!mounted) return
        setQrDataUrl(url)
      })
      .catch(() => {
        toast.error('订阅二维码生成失败，请稍后再试')
      })
      .finally(() => {
        if (mounted) setQrLoading(false)
      })

    return () => {
      mounted = false
    }
  }, [qrOpen, subscribeUrl])

  async function copySubscribe() {
    try {
      await copyText(subscribeUrl)
      toast.success('订阅链接已复制到剪贴板')
    } catch {
      toast.error('复制失败，请手动复制订阅链接')
    }
  }

  function openQr(clientName?: string) {
    setActiveClient(clientName ?? null)
    setQrOpen(true)
  }

  function handleSchemeImport(client: ClientItem) {
    if (!client.schemeBuilder) return
    const url = client.schemeBuilder(subscribeUrl)
    window.location.href = url
    toast.success(`已尝试唤起 ${client.name} 导入`)
  }

  return (
    <>
      <div className='space-y-6'>
        <PageHeader badge='客户端下载' title='客户端下载' />

        <div className='px-4 lg:px-6'>
          <a
            href='/knowledge#client-tutorials'
            className='group flex items-center justify-between gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-4 transition hover:border-primary/40 hover:bg-primary/10 sm:p-5'
          >
            <div className='min-w-0'>
              <div className='font-semibold text-foreground'>客户端订阅导入教程</div>
              <p className='mt-1 text-sm leading-6 text-muted-foreground'>
                不知道如何导入订阅？点击查看各客户端的详细操作步骤。
              </p>
            </div>
            <IconExternalLink className='size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5' />
          </a>
        </div>

        <div className='px-4 lg:px-6'>
          <Card className='overflow-hidden border-emerald-200/80 bg-gradient-to-r from-emerald-50 via-white to-sky-50 shadow-lg shadow-slate-200/50 dark:border-emerald-500/25 dark:from-emerald-500/10 dark:via-card dark:to-sky-500/10 dark:shadow-none'>
            <CardContent className='flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6'>
              <div className='flex items-center gap-4'>
                <div className='flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm dark:border-border/70 dark:bg-background/50'>
                  <img src='/logo.png' alt='屿哥云 App' className='size-full object-contain' />
                </div>
                <div className='space-y-2'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <h2 className='text-lg font-bold text-slate-900 dark:text-foreground'>屿哥云安卓版</h2>
                    <Badge variant='outline' className={badgeClassMap['推荐使用']}>推荐使用</Badge>
                  </div>
                  <p className='text-sm leading-6 text-slate-600 dark:text-muted-foreground'>
                    下载并安装后，直接打开 App，使用网站账号登录即可，无需手动导入订阅。
                  </p>
                </div>
              </div>
              <Button className='min-h-11 w-full shrink-0 sm:w-auto' asChild>
                <a href='https://hk.yugenb.dpdns.org:8444/app-updates/releases/android/app-1.2.1+11.apk'>
                  <IconDownload className='size-4' />
                  下载屿哥云安卓版
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>


        <div className='grid gap-6 px-4 lg:px-6'>


          <Card className='border-border/70 bg-card shadow-sm dark:border-border/70 dark:bg-card dark:shadow-none'>
            <CardHeader>
              <div className='flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between'>
                <div className='space-y-2'>
                  <div>
                    <CardTitle>客户端列表</CardTitle>
                    <CardDescription>{currentFilterDescription}</CardDescription>
                  </div>
                  <div className='flex flex-wrap gap-2'>
                    <Badge variant='outline' className='rounded-full border-border/70 bg-white/80 dark:border-border/70 dark:bg-background/35'>{deviceType === 'desktop' ? '桌面端' : '移动端'}</Badge>
                    <Badge variant='outline' className='rounded-full border-border/70 bg-white/80 dark:border-border/70 dark:bg-background/35'>
                      {deviceType === 'desktop'
                        ? desktopPlatformLabels[platformFilter as DesktopPlatform]
                        : mobilePlatformLabels[platformFilter as MobilePlatform]}
                    </Badge>
                    <Badge variant='outline' className='rounded-full border-primary/15 bg-primary/8 text-primary dark:bg-primary/12'>{filteredClients.length} 个客户端</Badge>
                  </div>
                </div>
                <div className='flex flex-col gap-3 md:flex-row xl:justify-end'>
                  <div className='grid min-w-0 gap-2 md:w-[160px]'>
                    <div className='text-sm font-medium text-foreground'>设备类型</div>
                    <Select value={deviceType} onValueChange={(value: DeviceType) => setDeviceType(value)}>
                      <SelectTrigger className='w-full rounded-2xl border-border/70 bg-card shadow-sm dark:border-border/70 dark:bg-background/35'>
                        <SelectValue placeholder='选择设备类型' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='desktop'>桌面端</SelectItem>
                        <SelectItem value='mobile'>移动端</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className='grid min-w-0 gap-2 md:w-[200px]'>
                    <div className='text-sm font-medium text-foreground'>系统平台</div>
                    <Select value={platformFilter} onValueChange={(value: PlatformFilter) => setPlatformFilter(value)}>
                      <SelectTrigger className='w-full rounded-2xl border-border/70 bg-card shadow-sm dark:border-border/70 dark:bg-background/35'>
                        <SelectValue placeholder='选择系统平台' />
                      </SelectTrigger>
                      <SelectContent>
                        {platformOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className='grid gap-4 xl:grid-cols-2'>
              {filteredClients.length ? (
                filteredClients.map((client) => {
                  const Icon = client.icon ?? IconDeviceDesktop
                  return (
                    <div
                      key={client.name}
                      className='flex h-full flex-col rounded-2xl border border-border/70 bg-muted/20 p-5 shadow-sm dark:border-border/70 dark:bg-background/35 dark:shadow-none'
                    >
                      <div className='flex items-start justify-between gap-4'>
                        <div className='flex items-start gap-4'>
                          <div className='flex size-12 items-center justify-center overflow-hidden rounded-2xl border border-border/70 bg-white text-slate-700 shadow-sm dark:border-border/70 dark:bg-primary/12 dark:text-primary dark:shadow-none'>
                            {client.image ? (
                              <img
                                src={client.image}
                                alt={`${client.name} 图标`}
                                className={`h-full w-full ${client.name === 'Clash' ? 'object-cover scale-110' : 'object-cover'}`}
                                loading='lazy'
                              />
                            ) : (
                              <Icon className='size-6' />
                            )}
                          </div>
                          <div>
                            <div className='flex flex-wrap items-center gap-2'>
                              <h3 className='text-lg font-semibold text-foreground'>{client.name}</h3>
                              {client.badges?.map((badge) => (
                                <Badge
                                  key={badge}
                                  variant='outline'
                                  className={`rounded-full ${badgeClassMap[badge] ?? 'border-border/70 bg-white/80 dark:border-border/70 dark:bg-background/35'}`}
                                >
                                  {badge}
                                </Badge>
                              ))}
                            </div>
                            <p className='mt-1 text-sm text-muted-foreground'>{client.platform}</p>
                          </div>
                        </div>
                      </div>
                      <p className='mt-4 text-sm text-muted-foreground'>{client.summary}</p>
                      <div className='mt-3 rounded-2xl border border-border/70 bg-white/80 px-4 py-3 text-sm text-slate-600 dark:border-border/70 dark:bg-background/40 dark:text-muted-foreground'>
                        {client.importHint}
                      </div>
                      {client.compatibilityNote ? (
                        <div className='mt-3 rounded-2xl border border-violet-200/80 bg-violet-50/80 px-4 py-3 text-sm text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300'>
                          {client.compatibilityNote}
                        </div>
                      ) : null}
                      <div className='mt-auto pt-5'>
                        <div className='flex flex-wrap gap-3'>
                          {client.downloads?.length ? (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button className='min-h-10 w-full justify-center sm:w-auto sm:min-w-[148px]'>
                                  <IconDownload className='size-4' />
                                  {client.primary}
                                  <IconChevronDown className='size-4' />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align='start' className='w-52'>
                                {client.downloads.map((download) => (
                                  <DropdownMenuItem key={download.label} asChild>
                                    <a href={download.href} target='_blank' rel='noreferrer'>
                                      {download.label}
                                    </a>
                                  </DropdownMenuItem>
                                ))}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          ) : (
                            <Button className='min-h-10 w-full justify-center sm:w-auto sm:min-w-[148px]' asChild>
                              <a href={client.link} target='_blank' rel='noreferrer'>
                                <IconDownload className='size-4' />
                                {client.primary}
                              </a>
                            </Button>
                          )}
                          {client.supportsScheme ? (
                            <Button variant='outline' className='min-h-10 w-full justify-center bg-card sm:w-auto sm:min-w-[124px] dark:bg-transparent' onClick={() => handleSchemeImport(client)}>
                              <IconExternalLink className='size-4' />
                              {client.schemeLabel ?? '一键导入'}
                            </Button>
                          ) : null}
                            {deviceType === 'desktop' && ['v2rayN', 'Clash'].includes(client.name) ? (
                              <>
                                <Button variant='outline' className='min-h-10 w-full justify-center bg-card sm:w-auto sm:min-w-[124px] dark:bg-transparent' onClick={copySubscribe}>
                                  <IconLink className='size-4' />
                                  复制订阅
                                </Button>
                                <Button variant='outline' className='min-h-10 w-full justify-center bg-card sm:w-auto sm:min-w-[124px] dark:bg-transparent' onClick={() => openQr(client.name)}>
                                  <IconQrcode className='size-4' />
                                  扫码导入
                                </Button>
                              </>
                            ) : null}

                        </div>
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className='xl:col-span-2 rounded-2xl border border-dashed border-border/70 bg-muted/20 p-8 text-center text-sm text-slate-500 dark:border-border/70 dark:bg-background/35 dark:text-muted-foreground'>
                  当前没有可用客户端。
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={qrOpen} onOpenChange={setQrOpen}>
        <DialogContent className='border-border/70 bg-card shadow-md dark:border-border dark:bg-card dark:shadow-black/30'>
          <DialogHeader>
            <DialogTitle>{activeClient ? `${activeClient} 订阅二维码` : '订阅二维码'}</DialogTitle>
            <DialogDescription>
              使用客户端内的扫码导入功能扫描二维码即可添加订阅。若扫码失败，也可以直接复制订阅链接。
            </DialogDescription>
          </DialogHeader>
          <div className='space-y-4'>
            <div className='mx-auto flex min-h-80 items-center justify-center rounded-2xl border border-border/70 bg-white p-4 shadow-inner dark:border-border/70 dark:bg-slate-950 dark:shadow-none'>
              {qrLoading ? (
                <div className='text-sm text-muted-foreground'>二维码生成中…</div>
              ) : qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt='订阅二维码'
                  className='h-72 w-72 rounded-xl border border-slate-200/70 bg-white p-2 dark:border-border dark:bg-slate-950'
                />
              ) : (
                <div className='text-sm text-muted-foreground'>暂时无法生成二维码</div>
              )}
            </div>
            <div className='rounded-2xl border border-border/70 bg-muted/20 p-4 dark:border-border/70 dark:bg-background/35'>
              <div className='text-sm text-muted-foreground'>当前订阅链接</div>
              <code className='mt-2 block break-all text-xs text-slate-800 dark:text-primary'>{subscribeUrl}</code>
            </div>
            <div className='flex flex-wrap gap-3'>
              <Button onClick={copySubscribe}>
                <IconCopy className='size-4' />
                复制订阅链接
              </Button>
              <Button variant='outline' className='bg-card dark:bg-transparent' onClick={() => setQrOpen(false)}>
                关闭
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
