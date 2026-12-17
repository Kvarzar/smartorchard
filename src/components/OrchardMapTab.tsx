import { ScanLine } from 'lucide-react'
import { ROWS, TREES_PER_ROW } from '@/data'
import { useOrchard } from '@/store'
import { TreeSheet } from '@/components/TreeSheet'

const LEGEND = [
  { color: 'hsl(var(--status-ok))', label: 'Здоровы' },
  { color: 'hsl(var(--status-warn))', label: 'Отклонения' },
  { color: 'hsl(var(--status-dead))', label: 'Погибли' },
] as const

export function OrchardMapTab() {
  const { trees, scan, scanningRow, flashIds, selectTree } = useOrchard()

  const counts = trees.reduce(
    (acc, t) => {
      acc[t.status]++
      return acc
    },
    { ok: 0, warn: 0, dead: 0 } as Record<'ok' | 'warn' | 'dead', number>,
  )

  return (
    <div className="space-y-3">
      {/* Статистика и легенда */}
      <div className="flex items-center gap-2">
        {LEGEND.map((l) => (
          <div
            key={l.label}
            className="flex-1 rounded-xl bg-card border border-border px-2.5 py-2 flex items-center gap-2"
          >
            <span className="w-3 h-3 rounded-[4px] shrink-0" style={{ backgroundColor: l.color }} />
            <div className="min-w-0">
              <p className="font-mono text-[15px] font-bold leading-none">
                {l.label === 'Здоровы' ? counts.ok : l.label === 'Отклонения' ? counts.warn : counts.dead}
              </p>
              <p className="text-[9.5px] text-muted-foreground font-semibold leading-tight mt-0.5">{l.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Карта */}
      <div className="rounded-2xl bg-card border border-border p-3">
        <div className="flex items-center justify-between px-0.5 pb-2">
          <h2 className="text-[13px] font-extrabold uppercase tracking-wide">Схема посадок</h2>
          <p className="text-[10px] text-muted-foreground font-semibold">
            {ROWS} рядов × {TREES_PER_ROW} деревьев · шаг 6×4 м
          </p>
        </div>

        {scan.running && (
          <div className="mb-2.5 rounded-xl bg-foreground text-background shadow-lg p-2.5 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-accent/20 text-accent flex items-center justify-center shrink-0">
              <ScanLine className="w-4 h-4 soft-pulse" />
            </span>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold leading-tight">
                Бортовой ИИ сканирует · ряд {scan.row}/{ROWS}, дерево {scan.tree}/{TREES_PER_ROW}
              </p>
              <div className="mt-1 h-1 rounded-full bg-background/20 overflow-hidden">
                <div
                  className="h-full bg-accent transition-all duration-75"
                  style={{ width: `${(scan.done / scan.total) * 100}%` }}
                />
              </div>
            </div>
            <span className="font-mono text-[13px] font-bold text-accent shrink-0">
              {scan.currentNdvi !== null ? scan.currentNdvi.toFixed(2) : '—'}
            </span>
          </div>
        )}

        <div className="relative">
          <div className="space-y-1">
            {Array.from({ length: ROWS }, (_, ri) => {
              const row = ri + 1
              const rowTrees = trees.filter((t) => t.row === row)
              const isScanRow = scan.running && scanningRow === row
              return (
                <div key={row} className="flex items-center gap-1">
                  <span
                    className={`w-7 text-[9px] font-mono font-bold text-right pr-1 transition-colors ${
                      isScanRow ? 'text-accent' : 'text-muted-foreground'
                    }`}
                  >
                    {isScanRow ? '▶' : `Р${row}`}
                  </span>
                  <div className="flex-1 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${TREES_PER_ROW}, 1fr)` }}>
                    {rowTrees.map((t) => (
                      <button
                        key={t.id}
                        className="tree-cell aspect-square rounded-[4px]"
                        data-status={t.status}
                        data-flash={flashIds.has(t.id) ? 'true' : 'false'}
                        onClick={() => selectTree(t.id)}
                        aria-label={`${t.id}, ${t.status === 'ok' ? 'здорово' : t.status === 'warn' ? 'отклонения' : 'погибло'}`}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <p className="text-[10px] text-muted-foreground mt-2.5 px-0.5">
          Нажмите на клетку, чтобы открыть паспорт дерева. Во время рейса трактора карта перекрашивается в реальном времени.
        </p>
      </div>

      <div className="h-2" />
      <TreeSheet />
    </div>
  )
}
