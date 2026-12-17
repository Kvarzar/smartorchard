import { Bell, Leaf } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useOrchard } from '@/store'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { Badge } from '@/components/ui/badge'
import { NotificationList } from '@/components/NotificationList'

export function Header() {
  const { unread, markRead, notifications, clearNotifications } = useOrchard()
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20000)
    return () => clearInterval(t)
  }, [])

  const dateStr = now.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'short' })

  return (
    <header className="sticky top-0 z-30 bg-background/90 backdrop-blur border-b border-border">
      <div className="flex items-center gap-3 px-4 h-14">
        <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary text-primary-foreground shrink-0">
          <Leaf className="w-5 h-5" strokeWidth={2.2} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2">
            <h1 className="text-[15px] font-extrabold tracking-tight leading-none">Умный Сад</h1>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">SmartOrchard</span>
          </div>
          <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
            Сад «Южный» · 12,4 га · {dateStr}
          </p>
        </div>
        <Sheet
          open={open}
          onOpenChange={(o) => {
            setOpen(o)
            if (o) markRead()
          }}
        >
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="relative w-9 h-9 rounded-xl" aria-label="Уведомления">
              <Bell className="w-[18px] h-[18px]" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center">
                  {unread > 9 ? '9+' : unread}
                </span>
              )}
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[340px] sm:w-[380px] flex flex-col">
            <SheetHeader className="flex-row items-center justify-between space-y-0">
              <SheetTitle className="text-base">Уведомления</SheetTitle>
              <Badge
                variant="secondary"
                className="cursor-pointer hover:bg-secondary/70"
                onClick={clearNotifications}
              >
                Очистить
              </Badge>
            </SheetHeader>
            <NotificationList items={notifications} />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
