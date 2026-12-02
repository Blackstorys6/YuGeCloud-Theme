import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { BellRing, CalendarClock, Gift, Layers3, LoaderCircle } from "lucide-react"
import { toast } from "sonner"

import { useAuth } from "@/features/auth/auth-context"
import { formatBytes, formatCurrency } from "@/lib/format"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { updateReminderSettings } from "@/lib/api/services/settings"
import type { UserInfo } from "@/lib/api/types"

function getErrorMessage(error: unknown, fallback: string) {
  if (typeof error === 'object' && error !== null) {
    const maybeResponse = 'response' in error ? (error as { response?: { data?: { message?: unknown } } }).response : undefined
    const responseMessage = maybeResponse?.data?.message
    if (typeof responseMessage === 'string' && responseMessage.trim()) return responseMessage

    const directMessage = 'message' in error ? (error as { message?: unknown }).message : undefined
    if (typeof directMessage === 'string' && directMessage.trim()) return directMessage
  }

  return fallback
}


type CompactMetricCardProps = {
  title: string
  value: string
  hint: string
  badge: string
  icon: React.ReactNode
}

function CompactMetricCard({ title, value, hint, badge, icon }: CompactMetricCardProps) {
  return (
    <Card className="@container/card flex h-full flex-col rounded-2xl border-border/70 bg-card shadow-sm">
      <CardHeader className="gap-1.5 pb-2">
        <div className="flex items-center justify-between gap-3">
          <CardDescription>{title}</CardDescription>
          <Badge variant="outline" className="rounded-full px-2.5 py-0.5 text-[11px]">
            {icon}
            {badge}
          </Badge>
        </div>
        <CardTitle className="text-[28px] font-semibold leading-none tabular-nums @[250px]/card:text-[30px]">
          {value}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-sm text-muted-foreground">{hint}</div>
      </CardContent>
    </Card>
  )
}

export function SectionCards() {
  const queryClient = useQueryClient()
  const { user, subscribe } = useAuth()
  const total = subscribe?.transfer_enable ?? user?.transfer_enable
  const upload = subscribe?.u ?? user?.u
  const download = subscribe?.d ?? user?.d
  const used = upload != null && download != null ? upload + download : null
  const usageRate = total != null && total > 0 && used != null
    ? Math.min(100, Math.round((used / total) * 100))
    : null
  const resetDay = subscribe?.reset_day
  const resetValue = typeof resetDay === 'number' && Number.isFinite(resetDay)
    ? `${Math.max(0, Math.ceil(resetDay))} 天`
    : '--'
  const resetBadge = typeof resetDay === 'number' ? '按后台规则' : '暂无数据'
  const [remindExpire, setRemindExpire] = useState(user?.remind_expire !== 0)
  const [remindTraffic, setRemindTraffic] = useState(user?.remind_traffic !== 0)

  const alertState = remindExpire && remindTraffic
    ? '到期与流量提醒已开启'
    : remindExpire
      ? '到期提醒已开启'
      : remindTraffic
        ? '流量提醒已开启'
        : '提醒未开启'

  const reminderMutation = useMutation({
    mutationFn: updateReminderSettings,
    onSuccess: (_data, variables) => {
      queryClient.setQueryData<UserInfo | undefined>(['settings-user'], (current) =>
        current
          ? {
              ...current,
              remind_expire: variables.remind_expire,
              remind_traffic: variables.remind_traffic,
            }
          : current,
      )
      toast.success('通知设置已更新')
    },
    onError: (error) => {
      toast.error(getErrorMessage(error, '通知设置更新失败，请稍后重试'))
      const current = queryClient.getQueryData<UserInfo>(['settings-user'])
      setRemindExpire(current?.remind_expire !== 0)
      setRemindTraffic(current?.remind_traffic !== 0)
    },
  })

  function handleToggleReminder(type: 'expire' | 'traffic') {
    const nextExpire = type === 'expire' ? !remindExpire : remindExpire
    const nextTraffic = type === 'traffic' ? !remindTraffic : remindTraffic

    setRemindExpire(nextExpire)
    setRemindTraffic(nextTraffic)
    reminderMutation.mutate({
      remind_expire: nextExpire ? 1 : 0,
      remind_traffic: nextTraffic ? 1 : 0,
    })
  }

  return (
    <div className="grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
      <CompactMetricCard
        title="邀请返利"
        value={formatCurrency(user?.commission_balance ?? 0)}
        hint="来自邀请用户的返佣金额，可继续累积。"
        badge="返利"
        icon={<Gift className="size-3.5" />}
      />

      <CompactMetricCard
        title="总流量配额"
        value={formatBytes(total)}
        hint="当前套餐周期内可使用的总流量额度。"
        badge="周期"
        icon={<Layers3 className="size-3.5" />}
      />

      <CompactMetricCard
        title="流量重置倒计时"
        value={resetValue}
        hint={`当前使用率 ${usageRate == null ? '--' : `${usageRate}%`} · 已用 ${used == null ? '--' : formatBytes(used)}`}
        badge={resetBadge}
        icon={<CalendarClock className="size-3.5" />}
      />

      <Card className="@container/card flex h-full flex-col rounded-2xl border-border/70 bg-card shadow-sm">
        <CardHeader className="gap-2 pb-3">
          <CardDescription>通知提醒</CardDescription>
          <CardTitle className="text-xl font-semibold leading-8 @[250px]/card:text-2xl">
            {alertState}
          </CardTitle>
          <CardAction>
            <Badge variant="outline">
              {reminderMutation.isPending ? <LoaderCircle className="size-4 animate-spin" /> : <BellRing className="size-4" />}
              {remindExpire || remindTraffic ? '已开启' : '可配置'}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-2 pt-0">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 px-3 py-2.5">
            <div>
              <div className="text-sm font-medium">到期提醒</div>
              <div className="mt-0.5 text-xs text-muted-foreground">套餐到期前邮件通知</div>
            </div>
            <Button
              size="sm"
              variant={remindExpire ? 'default' : 'outline'}
              className="rounded-lg"
              disabled={reminderMutation.isPending}
              onClick={() => handleToggleReminder('expire')}
            >
              {remindExpire ? '已开启' : '已关闭'}
            </Button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/20 px-3 py-2.5">
            <div>
              <div className="text-sm font-medium">流量提醒</div>
              <div className="mt-0.5 text-xs text-muted-foreground">流量接近阈值时邮件通知</div>
            </div>
            <Button
              size="sm"
              variant={remindTraffic ? 'default' : 'outline'}
              className="rounded-lg"
              disabled={reminderMutation.isPending}
              onClick={() => handleToggleReminder('traffic')}
            >
              {remindTraffic ? '已开启' : '已关闭'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
