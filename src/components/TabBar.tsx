import { Droplets, LayoutGrid, Tractor } from 'lucide-react'
import type { TabId } from '@/types'

const TABS: { id: TabId; label: string; icon: typeof Droplets }[] = [
  { id: 'irrigation', label: 'Полив', icon: Droplets },
  { id: 'map', label: 'Карта сада', icon: LayoutGrid },
  { id: 'monitoring', label: 'Мониторинг', icon: Tractor },
]

export function TabBar({ tab, onChange }: { tab: TabId; onChange: (t: TabId) => void }) {
  return (
    <nav className="absolute bottom-0 inset-x-0 z-40 bg-card border-t border-border pb-[env(safe-area-inset-bottom)]">
      <div className="grid grid-cols-3">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className="flex flex-col items-center gap-1 py-2.5 min-h-[44px] transition-colors"
              aria-current={active ? 'page' : undefined}
            >
              <span
                className={`flex items-center justify-center w-12 h-7 rounded-full transition-colors ${
                  active ? 'bg-primary/12 text-primary' : 'text-muted-foreground'
                }`}
              >
                <Icon className="w-[20px] h-[20px]" strokeWidth={active ? 2.4 : 2} />
              </span>
              <span className={`text-[10px] font-bold ${active ? 'text-primary' : 'text-muted-foreground'}`}>
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
