import { useState } from 'react'
import { Camera, QrCode } from 'lucide-react'
import { useOrchard } from '@/store'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { TreeStatus } from '@/types'

const STATUS_META: Record<TreeStatus, { label: string; cls: string }> = {
  ok: { label: 'Здорово, активный прирост', cls: 'bg-[hsl(var(--status-ok)/0.12)] text-[hsl(var(--status-ok))]' },
  warn: { label: 'Выявлены отклонения', cls: 'bg-[hsl(var(--status-warn)/0.14)] text-[hsl(var(--status-warn))]' },
  dead: { label: 'Погибло, подлежит корчёвке', cls: 'bg-destructive/10 text-destructive' },
}

export function TreeSheet() {
  const { trees, selectedTreeId, selectTree, addTreeNote } = useOrchard()
  const [note, setNote] = useState('')
  const tree = trees.find((t) => t.id === selectedTreeId) ?? null

  return (
    <Sheet open={!!tree} onOpenChange={(o) => !o && selectTree(null)}>
      <SheetContent
        side="bottom"
        className="rounded-t-3xl max-h-[82dvh] overflow-y-auto no-scrollbar sm:max-w-[430px] sm:mx-auto"
      >
        {tree && (
          <>
            <SheetHeader className="text-left space-y-0">
              <div className="flex items-center gap-2">
                <SheetTitle className="text-lg font-extrabold tracking-tight">{tree.id}</SheetTitle>
                <Badge variant="secondary" className="font-mono text-[10px] gap-1">
                  <QrCode className="w-3 h-3" /> QR на бирке
                </Badge>
              </div>
              <p className="text-[12px] text-muted-foreground mt-1">
                {tree.variety} · посажено {new Date(tree.plantedAt).toLocaleDateString('ru-RU')}
              </p>
              <Badge className={`mt-2 w-fit text-[11px] font-bold ${STATUS_META[tree.status].cls}`} variant="secondary">
                {STATUS_META[tree.status].label}
              </Badge>
            </SheetHeader>

            {/* Телеметрия */}
            <div className="grid grid-cols-3 gap-2 mt-4">
              {[
                { label: 'NDVI', value: tree.ndvi !== null ? tree.ndvi.toFixed(2) : '—' },
                { label: 'Крона', value: tree.crown !== null ? `${tree.crown}%` : '—' },
                { label: 'Сухие ветки', value: String(tree.dryBranches) },
              ].map((m) => (
                <div key={m.label} className="rounded-xl bg-muted p-2.5 text-center">
                  <p className="font-mono text-[17px] font-bold leading-none">{m.value}</p>
                  <p className="text-[9.5px] font-semibold text-muted-foreground mt-1 uppercase tracking-wide">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
            {tree.lastScan && (
              <p className="text-[10px] text-muted-foreground mt-2">
                Последнее сканирование бортовым ИИ: сегодня в {tree.lastScan}
              </p>
            )}

            {/* Урожайность */}
            {tree.yields.length > 0 && (
              <div className="mt-4">
                <h3 className="text-[12px] font-extrabold uppercase tracking-wide">Урожайность</h3>
                <div className="flex gap-2 mt-2">
                  {tree.yields.map((y) => (
                    <div key={y.year} className="flex-1 rounded-xl border border-border p-2.5 text-center">
                      <p className="font-mono text-[15px] font-bold">{y.kg} кг</p>
                      <p className="text-[10px] text-muted-foreground font-semibold">{y.year}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* История */}
            <div className="mt-4">
              <h3 className="text-[12px] font-extrabold uppercase tracking-wide">История жизни</h3>
              <div className="mt-2 space-y-0">
                {tree.history.map((h, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                      {i < tree.history.length - 1 && <span className="w-px flex-1 bg-border my-0.5" />}
                    </div>
                    <div className="pb-3 min-w-0">
                      <p className="text-[10px] font-mono text-muted-foreground">{h.date}</p>
                      <p className="text-[12.5px] leading-snug">{h.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Быстрая запись */}
            <div className="mt-1 space-y-2">
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Например: обнаружена тля на нижних ветках"
                className="w-full h-10 px-3 rounded-xl border border-input bg-card text-[13px] outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="flex gap-2">
                <Button
                  className="flex-1 h-10 font-bold"
                  disabled={!note.trim()}
                  onClick={() => {
                    addTreeNote(tree.id, note.trim())
                    setNote('')
                  }}
                >
                  Добавить запись
                </Button>
                <Button
                  variant="outline"
                  className="h-10 px-4"
                  onClick={() => {
                    addTreeNote(tree.id, 'Фото добавлено с камеры смартфона')
                  }}
                >
                  <Camera className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
