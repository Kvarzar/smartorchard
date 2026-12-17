export type TreeStatus = 'ok' | 'warn' | 'dead'

export interface YieldRecord {
  year: number
  kg: number
}

export interface HistoryRecord {
  date: string
  text: string
}

export interface TreeRecord {
  id: string
  row: number // 1..8
  col: number // 1..12
  variety: string
  plantedAt: string
  status: TreeStatus
  ndvi: number | null
  crown: number | null // плотность кроны, %
  dryBranches: number
  yields: YieldRecord[]
  history: HistoryRecord[]
  lastScan: string | null
}

export type ZoneFault = 'pressure' | 'air' | null

export interface Zone {
  id: number
  name: string
  on: boolean
  moisture: number // %
  fault: ZoneFault
}

export interface Scenario {
  id: number
  name: string
  start: string // HH:MM
  end: string
  zones: number[]
  volume: number // м³ за цикл
  enabled: boolean
}

export type NoticeType = 'alert' | 'info' | 'success'

export interface Notice {
  id: number
  time: string
  title: string
  body: string
  type: NoticeType
}

export interface ScanProgress {
  running: boolean
  row: number
  tree: number // индекс дерева в ряду
  done: number
  total: number
  currentNdvi: number | null
}

export interface ScanAnomaly {
  treeId: string
  issue: string
}

export interface ScanResult {
  date: string
  avgNdvi: number
  scanned: number
  anomalies: ScanAnomaly[]
  byRow: number[]
}

export type TabId = 'irrigation' | 'map' | 'monitoring'
