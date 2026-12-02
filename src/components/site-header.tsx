import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from '@/components/theme-toggle'
import { appConfig } from '@/lib/config'

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-(--header-height) shrink-0 items-center gap-2 border-b border-border/70 bg-background/90 backdrop-blur-xl transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-2 px-5 lg:px-8">
        <SidebarTrigger className="-ml-2 rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground" />
        <Separator orientation="vertical" className="mx-2 h-5 bg-border/80" />
        <div>
          <h1 className="text-sm font-semibold tracking-tight text-foreground">{appConfig.appName}</h1>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
