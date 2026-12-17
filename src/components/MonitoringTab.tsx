import { AlertTriangle, Check, Download, Play, Radar, Tractor } from 'lucide-react'
import { SENSORS, TRACTOR, ROWS } from '@/data'
import { useOrchard } from '@/store'
import { Button } from '@/components/ui/button'

function NdviHistogram({ byRow }: { byRow: number[] }) {
  const max = Math.max(...byRow, 0.01)
  return (
    <div>
      <div className="flex items-end gap-1.5 h-20">
        {byRow.map((v, i) => (
          <div key={i} className="flex-1 self-stretch flex flex-col items-center gap-1">
            <span className="font-mono text-[9px] text-muted-foreground">{v.toFixed(2)}</span>
            <div
              className={`w-full rounded-t-md min-h-[3px] ${v < 0.42 ? 'bg-[hsl(var(--status-warn))]' : 'bg-[hsl(var(--status-ok))]'}`}
              style={{ height: `${(v / max) * 72}%` }}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-1.5 mt-1">
        {byRow.map((_, i) => (
          <span key={i} className="flex-1 text-center font-mono text-[8.5px] text-muted-foreground">
            Р{i + 1}
          </span>
        ))}
      </div>
    </div>
  )
}

export function MonitoringTab({ onGoToMap }: { onGoToMap: () => void }) {
  const { scan, startScan, lastScan, selectTree } = useOrchard()

  const exportCsv = () => {
    if (!lastScan) return
    const rows = [
      ['Параметр', 'Значение'],
      ['Дата рейса', lastScan.date],
      ['Просканировано деревьев', String(lastScan.scanned)],
      ['Средний NDVI', lastScan.avgNdvi.toFixed(3)],
      ['Отклонений', String(lastScan.anomalies.length)],
      [],
      ['Дерево', 'Проблема'],
      ...lastScan.anomalies.map((a) => [a.treeId, a.issue]),
    ]
    const csv = rows.map((r) => r.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(';')).join('\r\n')
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `smartorchard-scan-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4">
      {/* Техника */}
      <section className="rounded-2xl bg-card border border-border p-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Tractor className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[14px] font-extrabold leading-tight">Бортовой компьютер БК-7</h2>
            <p className="text-[11px] text-muted-foreground truncate">{TRACTOR}</p>
          </div>
        </div>

        <div className="mt-3.5 space-y-2">
          {SENSORS.map((s) => (
            <div key={s.name} className="flex items-center gap-2.5 rounded-xl bg-muted px-3 py-2.5">
              <span className="w-5 h-5 rounded-full bg-[hsl(var(--status-ok)/0.15)] text-[hsl(var(--status-ok))] flex items-center justify-center shrink-0">
                <Check className="w-3 h-3" strokeWidth={3} />
              </span>
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold leading-tight">{s.name}</p>
                <p className="text-[10.5px] text-muted-foreground">{s.detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Запуск рейса */}
      <section className="rounded-2xl bg-foreground text-background p-4">
        <div className="flex items-center gap-2">
          <Radar className={`w-4 h-4 ${scan.running ? 'text-accent soft-pulse' : 'text-accent'}`} />
          <h2 className="text-[13px] font-extrabold uppercase tracking-wide">Рейс сканирования</h2>
        </div>
        <p className="text-[12px] opacity-75 mt-1.5 leading-snug">
          Трактор проходит все {ROWS} межтурядий, совмещая культивацию со сканированием. Бортовой ИИ оценивает NDVI,
          плотность кроны и сухие ветки каждого дерева — карта сада обновляется без участия человека.
        </p>
        <div className="mt-3 flex items-center justify-between text-[11px] opacity-80">
          <span>Расписание: 1 раз в месяц</span>
          <span className="font-mono font-bold">
            {scan.running ? `ряд ${scan.row}/${ROWS}` : lastScan ? `последний: ${lastScan.date}` : 'рейсов ещё не было'}
          </span>
        </div>
        <Button
          className="mt-3 w-full h-11 font-extrabold bg-accent text-accent-foreground hover:bg-accent/90"
          disabled={scan.running}
          onClick={() => {
            startScan()
            onGoToMap()
          }}
        >
          <Play className="w-4 h-4 mr-2" />
          {scan.running ? 'Сканирование идёт…' : 'Запустить рейс'}
        </Button>
        <p className="text-[10px] opacity-60 mt-2 text-center">
          Во время рейса приложение переключится на карту — наблюдайте за перекраской деревьев в реальном времени.
        </p>
      </section>

      {/* Результаты */}
      {lastScan && !scan.running && (
        <section className="rounded-2xl bg-card border border-border p-4 mb-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-extrabold uppercase tracking-wide">Итоги рейса</h2>
            <span className="text-[10px] font-mono text-muted-foreground">{lastScan.date}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 mt-3">
            {[
              { label: 'Сканировано', value: String(lastScan.scanned) },
              { label: 'Средний NDVI', value: lastScan.avgNdvi.toFixed(2) },
              { label: 'Отклонения', value: String(lastScan.anomalies.length) },
            ].map((m) => (
              <div key={m.label} className="rounded-xl bg-muted p-2.5 text-center">
                <p className="font-mono text-[17px] font-bold leading-none">{m.value}</p>
                <p className="text-[9px] font-semibold text-muted-foreground mt-1 uppercase tracking-wide">{m.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-4">
            <h3 className="text-[12px] font-extrabold uppercase tracking-wide">NDVI по рядам</h3>
            <div className="mt-2">
              <NdviHistogram byRow={lastScan.byRow} />
            </div>
          </div>

          {lastScan.anomalies.length > 0 ? (
            <div className="mt-4">
              <h3 className="text-[12px] font-extrabold uppercase tracking-wide flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-[hsl(var(--status-warn))]" />
                Проблемные деревья ({lastScan.anomalies.length})
              </h3>
              <div className="mt-2 space-y-1.5 max-h-40 overflow-y-auto no-scrollbar">
                {lastScan.anomalies.map((a) => (
                  <button
                    key={a.treeId}
                    onClick={() => {
                      selectTree(a.treeId)
                      onGoToMap()
                    }}
                    className="w-full text-left rounded-xl border border-border px-3 py-2 hover:bg-muted transition-colors"
                  >
                    <p className="font-mono text-[12px] font-bold">{a.treeId}</p>
                    <p className="text-[11px] text-muted-foreground leading-snug">{a.issue}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-[12px] text-[hsl(var(--status-ok))] font-semibold">
              Все деревья в норме — аномалий не выявлено.
            </p>
          )}

          <Button variant="secondary" className="mt-4 w-full h-10 font-bold" onClick={exportCsv}>
            <Download className="w-4 h-4 mr-2" />
            Экспорт отчёта (CSV)
          </Button>
        </section>
      )}
    </div>
  )
}
