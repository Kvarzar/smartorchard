import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { generateTrees, generateZones, ROWS, SCENARIOS, TREES_PER_ROW, TOTAL_TREES } from './data'
import type {
  Notice,
  NoticeType,
  ScanProgress,
  ScanResult,
  Scenario,
  TreeRecord,
  Zone,
} from './types'

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

interface ToastState {
  title: string
  body: string
  type: NoticeType
}

interface OrchardState {
  trees: TreeRecord[]
  zones: Zone[]
  scenarios: Scenario[]
  pressure: number
  pressureHistory: number[]
  totalFlow: number
  notifications: Notice[]
  unread: number
  toast: ToastState | null
  scan: ScanProgress
  lastScan: ScanResult | null
  scanningRow: number
  flashIds: Set<string>

  toggleZone: (id: number) => void
  fixFault: (id: number) => void
  toggleScenario: (id: number) => void
  runScenarioNow: (id: number) => void
  runDiagnostics: () => Promise<{ zone: string; pressure: number; ok: boolean }[]>
  pushNote: (title: string, body: string, type: NoticeType) => void
  dismissToast: () => void
  markRead: () => void
  clearNotifications: () => void

  startScan: () => void
  selectTree: (id: string | null) => void
  selectedTreeId: string | null
  addTreeNote: (id: string, text: string) => void
}

const OrchardCtx = createContext<OrchardState | null>(null)

function nowTime() {
  return new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}

export function OrchardProvider({ children }: { children: ReactNode }) {
  const [trees, setTrees] = useState<TreeRecord[]>(() => generateTrees())
  const [zones, setZones] = useState<Zone[]>(() => generateZones())
  const [scenarios, setScenarios] = useState<Scenario[]>(SCENARIOS)
  const [pressure, setPressure] = useState(2.42)
  const [pressureHistory, setPressureHistory] = useState<number[]>(() =>
    Array.from({ length: 40 }, () => 2.42 + (Math.random() - 0.5) * 0.06),
  )
  const [notifications, setNotifications] = useState<Notice[]>([
    {
      id: 1,
      time: nowTime(),
      title: 'Система готова',
      body: 'Контроллеры магистральных узлов на связи, давление в норме.',
      type: 'info',
    },
  ])
  const [unread, setUnread] = useState(1)
  const [toast, setToast] = useState<ToastState | null>(null)
  const [scan, setScan] = useState<ScanProgress>({
    running: false,
    row: 1,
    tree: 0,
    done: 0,
    total: TOTAL_TREES,
    currentNdvi: null,
  })
  const [scanningRow, setScanningRow] = useState(1)
  const [lastScan, setLastScan] = useState<ScanResult | null>(null)
  const [flashIds, setFlashIds] = useState<Set<string>>(new Set())
  const [selectedTreeId, setSelectedTreeId] = useState<string | null>(null)

  const zonesRef = useRef(zones)
  zonesRef.current = zones
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scanTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const noticeId = useRef(2)

  const pushNote = useCallback((title: string, body: string, type: NoticeType) => {
    setNotifications((prev) =>
      [{ id: noticeId.current++, time: nowTime(), title, body, type }, ...prev].slice(0, 60),
    )
    setUnread((u) => u + 1)
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast({ title, body, type })
    toastTimer.current = setTimeout(() => setToast(null), 4200)
  }, [])

  const dismissToast = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current)
    setToast(null)
  }, [])

  // ---- Тик симуляции полива: влажность, давление, аварии ----
  useEffect(() => {
    const t = setInterval(() => {
      const zs = zonesRef.current
      const active = zs.filter((z) => z.on)

      // давление: от числа открытых зон и неисправностей
      const faultyPressure = active.filter((z) => z.fault === 'pressure').length
      const p = clamp(
        2.72 - active.length * 0.075 - faultyPressure * 0.35 + (Math.random() - 0.5) * 0.09,
        0.9,
        3.1,
      )
      setPressure(p)
      setPressureHistory((h) => [...h.slice(-39), p])

      // влажность почвы
      if (active.length > 0 || zs.some((z) => z.moisture > 18)) {
        setZones((prev) =>
          prev.map((z) =>
            z.on
              ? { ...z, moisture: clamp(z.moisture + 1.1, 0, 100) }
              : { ...z, moisture: clamp(z.moisture - 0.06, 18, 100) },
          ),
        )
      }

      // случайные события на магистрали
      const candidates = zs.filter((z) => z.on && !z.fault)
      if (candidates.length > 0 && Math.random() < 0.014) {
        const zone = candidates[Math.floor(Math.random() * candidates.length)]
        const kind = Math.random() < 0.55 ? 'pressure' : 'air'
        setZones((prev) => prev.map((z) => (z.id === zone.id ? { ...z, fault: kind } : z)))
        if (kind === 'pressure') {
          pushNote(
            'Падение давления',
            `В ${zone.name} давление ниже нормы — ${(1.0 + Math.random() * 0.5).toFixed(1)} бар. Проверьте магистральный узел.`,
            'alert',
          )
        } else {
          pushNote(
            'Завоздушивание капельниц',
            `В ${zone.name} воздух в линии, полив неравномерный. Запустите продувку капельниц.`,
            'alert',
          )
        }
      }
    }, 1000)
    return () => clearInterval(t)
  }, [pushNote])

  // ---- общий расход ----
  const totalFlow = useMemo(
    () =>
      zones.reduce((sum, z) => {
        if (!z.on) return sum
        const k = z.fault === 'pressure' ? 0.45 : z.fault === 'air' ? 0.7 : 1
        return sum + 3.4 * k
      }, 0),
    [zones],
  )

  const toggleZone = useCallback((id: number) => {
    setZones((prev) => prev.map((z) => (z.id === id ? { ...z, on: !z.on, fault: null } : z)))
  }, [])

  const fixFault = useCallback(
    (id: number) => {
      setZones((prev) => prev.map((z) => (z.id === id ? { ...z, fault: null } : z)))
      const zone = zonesRef.current.find((z) => z.id === id)
      if (zone) pushNote('Неисправность устранена', `${zone.name}: линия продувена, давление восстановлено.`, 'success')
    },
    [pushNote],
  )

  const toggleScenario = useCallback((id: number) => {
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)))
  }, [])

  const runScenarioNow = useCallback(
    (id: number) => {
      const sc = scenarios.find((s) => s.id === id)
      if (!sc) return
      setZones((prev) => prev.map((z) => (sc.zones.includes(z.id) ? { ...z, on: true, fault: null } : z)))
      pushNote('Сценарий запущен', `«${sc.name}»: полив зон ${sc.zones.join(', ')} до ${sc.end}.`, 'success')
    },
    [scenarios, pushNote],
  )

  const runDiagnostics = useCallback(async () => {
    await new Promise((r) => setTimeout(r, 1800))
    const zs = zonesRef.current
    const active = zs.filter((z) => z.on)
    const faulty = active.filter((z) => z.fault === 'pressure').length
    const base = clamp(2.72 - active.length * 0.075 - faulty * 0.35, 0.9, 3.1)
    return zs.map((z) => ({
      zone: z.name,
      pressure: z.on ? clamp(base + (Math.random() - 0.5) * 0.15, 1.0, 3.0) : 0,
      ok: !z.fault,
    }))
  }, [])

  const markRead = useCallback(() => setUnread(0), [])
  const clearNotifications = useCallback(() => {
    setNotifications([])
    setUnread(0)
  }, [])

  // ---- Рейс сканирования ----
  const startScan = useCallback(() => {
    if (scanTimer.current) return
    setScan({ running: true, row: 1, tree: 0, done: 0, total: TOTAL_TREES, currentNdvi: null })
    setScanningRow(1)
    pushNote('Рейс начался', 'Трактор вышел в межтурядье 1. Бортовой ИИ сканирует кроны.', 'info')

    let idx = 0
    const anomalies: { treeId: string; issue: string }[] = []
    const byRowSum = Array.from({ length: ROWS }, () => 0)

    const step = () => {
      if (idx >= TOTAL_TREES) {
        if (scanTimer.current) clearInterval(scanTimer.current)
        scanTimer.current = null
        const byRow = byRowSum.map((s) => s / TREES_PER_ROW)
        const avgNdvi = byRowSum.reduce((a, b) => a + b, 0) / TOTAL_TREES
        setLastScan({
          date: new Date().toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          }),
          avgNdvi,
          scanned: TOTAL_TREES,
          anomalies,
          byRow,
        })
        setScan((s) => ({ ...s, running: false, currentNdvi: null }))
        pushNote(
          'Рейс завершён',
          `Просканировано ${TOTAL_TREES} деревьев, средний NDVI ${avgNdvi.toFixed(2)}, отклонений: ${anomalies.length}. Карта сада обновлена.`,
          'success',
        )
        return
      }

      const row = Math.floor(idx / TREES_PER_ROW) + 1
      const col = (idx % TREES_PER_ROW) + 1
      const id = `Р${row}-Д${String(col).padStart(2, '0')}`

      const rowBias = (row % 3) * 0.02
      // сумма трёх случайных даёт нормальный хвост — часть деревьев гарантированно в зоне стресса
      const gauss = Math.random() + Math.random() + Math.random() - 1.5
      const ndvi = clamp(0.62 + rowBias + gauss * 0.28, 0.06, 0.92)
      const crown = clamp(45 + (ndvi - 0.5) * 70 + Math.random() * 14, 8, 96)
      const dryBranches = ndvi < 0.32 ? Math.round(2 + Math.random() * 5) : Math.random() < 0.12 ? 1 : 0
      const status = ndvi < 0.2 ? 'dead' : ndvi < 0.42 ? 'warn' : 'ok'

      byRowSum[row - 1] += ndvi
      if (status !== 'ok') {
        anomalies.push({
          treeId: id,
          issue:
            status === 'dead'
              ? 'Вероятно погибло (NDVI критически низкий, сухие ветки)'
              : `Стресс кроны (NDVI ${ndvi.toFixed(2)}, сухих веток: ${dryBranches})`,
        })
      }

      setTrees((prev) =>
        prev.map((t) =>
          t.id === id
            ? {
                ...t,
                ndvi,
                crown: Math.round(crown),
                dryBranches,
                status,
                lastScan: nowTime(),
                history:
                  status !== 'ok' && t.status === 'ok'
                    ? [
                        {
                          date: new Date().toISOString().slice(0, 10),
                          text: 'Бортовой ИИ: выявлено отклонение по NDVI',
                        },
                        ...t.history,
                      ]
                    : t.history,
              }
            : t,
        ),
      )
      setFlashIds((prev) => new Set(prev).add(id))
      setTimeout(() => {
        setFlashIds((cur) => {
          const n = new Set(cur)
          n.delete(id)
          return n
        })
      }, 900)
      setScanningRow(row)
      setScan({ running: true, row, tree: col, done: idx + 1, total: TOTAL_TREES, currentNdvi: ndvi })
      idx++
    }

    scanTimer.current = setInterval(step, 75)
  }, [pushNote])

  // чистка при размонтировании
  useEffect(() => {
    return () => {
      if (scanTimer.current) clearInterval(scanTimer.current)
      if (toastTimer.current) clearTimeout(toastTimer.current)
    }
  }, [])

  const selectTree = useCallback((id: string | null) => setSelectedTreeId(id), [])

  const addTreeNote = useCallback(
    (id: string, text: string) => {
      setTrees((prev) =>
        prev.map((t) =>
          t.id === id
            ? { ...t, history: [{ date: new Date().toISOString().slice(0, 10), text }, ...t.history] }
            : t,
        ),
      )
      pushNote('Запись добавлена', `В паспорт ${id} внесено примечание.`, 'success')
    },
    [pushNote],
  )

  const value: OrchardState = {
    trees,
    zones,
    scenarios,
    pressure,
    pressureHistory,
    totalFlow,
    notifications,
    unread,
    toast,
    scan,
    lastScan,
    scanningRow,
    flashIds,
    toggleZone,
    fixFault,
    toggleScenario,
    runScenarioNow,
    runDiagnostics,
    pushNote,
    dismissToast,
    markRead,
    clearNotifications,
    startScan,
    selectTree,
    selectedTreeId,
    addTreeNote,
  }

  return <OrchardCtx.Provider value={value}>{children}</OrchardCtx.Provider>
}

export function useOrchard() {
  const ctx = useContext(OrchardCtx)
  if (!ctx) throw new Error('useOrchard вне провайдера')
  return ctx
}
