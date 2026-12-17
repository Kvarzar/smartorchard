import { useState } from 'react'
import { Activity, AlertTriangle, CheckCircle2, Play, Wind } from 'lucide-react'
import { useOrchard } from '@/store'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

function Sparkline({ data, min, max }: { data: number[]; min: number; max: number }) {
  const w = 120
  const h = 36
  const pts = data
    .map((v, i) => {
      const x = (i / (data.length - 1)) * w
      const y = h - ((v - min) / (max - min)) * (h - 4) - 2
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-9" preserveAspectRatio="none" aria-hidden>
      <polyline points={pts} fill="none" stroke="hsl(var(--accent))" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function IrrigationTab() {
  const {
    zones,
    scenarios,
    pressure,
    pressureHistory,
    totalFlow,
    toggleZone,
    fixFault,
    toggleScenario,
    runScenarioNow,
    runDiagnostics,
  } = useOrchard()

  const [diagRunning, setDiagRunning] = useState(false)
  const [diagResult, setDiagResult] = useState<{ zone: string; pressure: number; ok: boolean }[] | null>(null)

  const activeZones = zones.filter((z) => z.on).length
  const pressureOk = pressure >= 1.6
  const anyFault = zones.some((z) => z.fault)

  const runDiag = async () => {
    setDiagRunning(true)
    setDiagResult(null)
    const result = await runDiagnostics()
    setDiagResult(result)
    setDiagRunning(false)
  }

  return (
    <div className="space-y-4">
      {/* Магистраль */}
      <section className="rounded-2xl bg-card border border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-accent" />
            <h2 className="text-[13px] font-extrabold uppercase tracking-wide">Магистраль</h2>
          </div>
          <span
            className={`flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full ${
              anyFault
                ? 'bg-destructive/10 text-destructive'
                : activeZones > 0
                  ? 'bg-accent/10 text-accent'
                  : 'bg-muted text-muted-foreground'
            }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${anyFault ? 'bg-destructive soft-pulse' : activeZones > 0 ? 'bg-accent soft-pulse' : 'bg-muted-foreground'}`} />
            {anyFault ? 'Внимание' : activeZones > 0 ? 'Полив идёт' : 'Ожидание'}
          </span>
        </div>

        <div className="mt-3 flex items-end justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-mono text-[34px] font-bold leading-none tracking-tight">
                {pressure.toFixed(2)}
              </span>
              <span className="text-sm font-bold text-muted-foreground">бар</span>
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">
              расход{' '}
              <span className="font-mono font-bold text-foreground">{totalFlow.toFixed(1)}</span> м³/ч · открыто{' '}
              <span className="font-mono font-bold text-foreground">{activeZones}</span> из {zones.length} зон
            </p>
          </div>
          <div className="w-[132px] shrink-0">
            <Sparkline data={pressureHistory} min={0.8} max={3.2} />
            <p className="text-[9px] text-muted-foreground text-right -mt-0.5">давление, последние 40 с</p>
          </div>
        </div>
      </section>

      {/* Зоны */}
      <section className="rounded-2xl bg-card border border-border p-4">
        <h2 className="text-[13px] font-extrabold uppercase tracking-wide">Зоны полива</h2>
        <p className="text-[11px] text-muted-foreground mt-0.5">Контроллеры магистральных узлов · ряды 1–8</p>
        <div className="mt-3 space-y-2">
          {zones.map((z) => (
            <div
              key={z.id}
              className={`rounded-xl border p-3 transition-colors ${
                z.fault ? 'border-destructive/50 bg-destructive/[0.04]' : 'border-border'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[13px] font-bold truncate">{z.name}</p>
                    {z.fault === 'pressure' && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-destructive">
                        <AlertTriangle className="w-3 h-3" /> давление
                      </span>
                    )}
                    {z.fault === 'air' && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-destructive">
                        <Wind className="w-3 h-3" /> воздух
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Progress value={z.moisture} className="h-1.5 flex-1" />
                    <span className="font-mono text-[11px] font-bold text-muted-foreground w-9 text-right">
                      {Math.round(z.moisture)}%
                    </span>
                  </div>
                </div>
                <Switch
                  checked={z.on}
                  onCheckedChange={() => toggleZone(z.id)}
                  aria-label={`${z.name}: включить полив`}
                />
              </div>
              {z.fault && (
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-2.5 h-8 text-xs w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => fixFault(z.id)}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Продуть линию — неисправность устранена
                </Button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Сценарии */}
      <section className="rounded-2xl bg-card border border-border p-4">
        <h2 className="text-[13px] font-extrabold uppercase tracking-wide">Автоматические сценарии</h2>
        <div className="mt-3 space-y-2">
          {scenarios.map((s) => (
            <div key={s.id} className="rounded-xl border border-border p-3">
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-bold">{s.name}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    <span className="font-mono font-bold text-foreground">
                      {s.start}–{s.end}
                    </span>{' '}
                    · зоны {s.zones.join(', ')} · ~{s.volume} м³
                  </p>
                </div>
                <Switch
                  checked={s.enabled}
                  onCheckedChange={() => toggleScenario(s.id)}
                  aria-label={`${s.name}: по расписанию`}
                />
              </div>
              <Button
                variant="secondary"
                size="sm"
                className="mt-2.5 h-8 text-xs w-full"
                onClick={() => runScenarioNow(s.id)}
              >
                <Play className="w-3.5 h-3.5 mr-1.5" />
                Запустить сейчас
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* Диагностика */}
      <section className="rounded-2xl bg-card border border-border p-4 mb-2">
        <h2 className="text-[13px] font-extrabold uppercase tracking-wide">Диагностика магистрали</h2>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Опрос всех узлов: давление по зонам, утечки, воздушные пробки
        </p>
        <Button className="mt-3 w-full h-10 font-bold" onClick={runDiag} disabled={diagRunning}>
          {diagRunning ? 'Опрос контроллеров…' : 'Запустить проверку'}
        </Button>
        {diagRunning && <Progress value={undefined} className="mt-3 h-1.5 animate-pulse" />}
        {diagResult && (
          <div className="mt-3 rounded-xl bg-muted p-3 space-y-1.5">
            {diagResult.map((d) => (
              <div key={d.zone} className="flex items-center justify-between text-[12px]">
                <span className="font-medium">{d.zone}</span>
                <span className="flex items-center gap-1.5 font-mono font-bold">
                  {d.pressure > 0 ? `${d.pressure.toFixed(2)} бар` : 'закрыта'}
                  {d.ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[hsl(var(--status-ok))]" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
                  )}
                </span>
              </div>
            ))}
            <p className="text-[10px] text-muted-foreground pt-1">
              {pressureOk ? 'Давление в пределах нормы (1,6–3,0 бар).' : 'Давление ниже нормы — проверьте насосную станцию.'}
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
