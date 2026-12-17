import { AlertTriangle, CheckCircle2, Info, Leaf, X } from 'lucide-react'
import { useOrchard } from '@/store'

const ICONS = {
  alert: <AlertTriangle className="w-4 h-4 text-destructive" />,
  info: <Info className="w-4 h-4 text-accent" />,
  success: <CheckCircle2 className="w-4 h-4 text-[hsl(var(--status-ok))]" />,
}

/** Push-уведомление в стиле мобильного ОС — падает сверху поверх интерфейса */
export function PushToast() {
  const { toast, dismissToast } = useOrchard()
  if (!toast) return null
  return (
    <div className="absolute inset-x-3 top-3 z-50 pointer-events-none">
      <div className="push-toast pointer-events-auto rounded-2xl bg-foreground text-background shadow-xl p-3 pr-2.5 flex items-start gap-2.5">
        <div className="flex items-center gap-2 w-full min-w-0">
          <div className="w-7 h-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shrink-0">
            <Leaf className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-wide opacity-70">SmartOrchard · сейчас</p>
              <button
                onClick={dismissToast}
                className="opacity-60 hover:opacity-100 transition-opacity -mt-0.5"
                aria-label="Закрыть уведомление"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              {ICONS[toast.type]}
              <p className="text-[13px] font-bold leading-tight truncate">{toast.title}</p>
            </div>
            <p className="text-[12px] opacity-80 leading-snug mt-0.5">{toast.body}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
