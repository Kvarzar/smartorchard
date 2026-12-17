import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import type { Notice } from '@/types'

const ICONS = {
  alert: <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />,
  info: <Info className="w-4 h-4 text-accent shrink-0 mt-0.5" />,
  success: <CheckCircle2 className="w-4 h-4 text-[hsl(var(--status-ok))] shrink-0 mt-0.5" />,
}

export function NotificationList({ items }: { items: Notice[] }) {
  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center py-16 gap-3">
        <Info className="w-8 h-8 text-muted-foreground/50" />
        <p className="text-sm text-muted-foreground">Уведомлений пока нет</p>
        <p className="text-xs text-muted-foreground/70 max-w-[240px]">
          Здесь появятся push-сообщения о давлении в магистрали, завоздушивании и рейсах сканирования.
        </p>
      </div>
    )
  }
  return (
    <div className="flex-1 overflow-y-auto no-scrollbar mt-4 -mx-4 px-4 space-y-2 pb-4">
      {items.map((n) => (
        <div key={n.id} className="rounded-xl border border-border bg-card p-3 flex gap-2.5">
          {ICONS[n.type]}
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <p className="text-[13px] font-bold leading-tight">{n.title}</p>
              <span className="text-[10px] text-muted-foreground font-mono shrink-0">{n.time}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{n.body}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
