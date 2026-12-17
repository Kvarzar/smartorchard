import type { Scenario, TreeRecord, Zone } from './types'

export const ROWS = 8
export const TREES_PER_ROW = 12
export const TOTAL_TREES = ROWS * TREES_PER_ROW

export const VARIETIES = ['Нонпарель', 'Никольский', 'Фриано', 'Приморский 3']

const rand = (min: number, max: number) => min + Math.random() * (max - min)
const pick = <T>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]

export function treeId(row: number, col: number) {
  return `Р${row}-Д${String(col).padStart(2, '0')}`
}

export function generateTrees(): TreeRecord[] {
  const trees: TreeRecord[] = []
  for (let r = 1; r <= ROWS; r++) {
    for (let c = 1; c <= TREES_PER_ROW; c++) {
      const roll = Math.random()
      const status = roll < 0.86 ? 'ok' : roll < 0.96 ? 'warn' : 'dead'
      const plantedYear = pick([2021, 2022, 2023])
      const yields: TreeRecord['yields'] =
        plantedYear <= 2021
          ? [
              { year: 2024, kg: Math.round(rand(6, 14) * 10) / 10 },
              { year: 2025, kg: Math.round(rand(8, 18) * 10) / 10 },
            ]
          : plantedYear === 2022
            ? [{ year: 2025, kg: Math.round(rand(2, 7) * 10) / 10 }]
            : []

      const history: TreeRecord['history'] = [
        { date: `${plantedYear}-04-${String(10 + r).padStart(2, '0')}`, text: 'Посадка саженца, схема 6×4 м' },
      ]
      if (status !== 'ok') {
        history.push({
          date: '2026-11-0' + (1 + ((r + c) % 9)),
          text: status === 'dead' ? 'Крона высохла, признаков жизни нет' : 'Пожелтение листвы, слабый прирост',
        })
      }
      if ((r * TREES_PER_ROW + c) % 7 === 0) {
        history.push({ date: '2026-10-18', text: 'Обработка: хлорокись меди, 0,4% — клястероспориоз' })
      }

      trees.push({
        id: treeId(r, c),
        row: r,
        col: c,
        variety: VARIETIES[(r + c) % VARIETIES.length],
        plantedAt: `${plantedYear}-04-${String(10 + r).padStart(2, '0')}`,
        status,
        ndvi: status === 'dead' ? rand(0.1, 0.2) : status === 'warn' ? rand(0.35, 0.48) : rand(0.55, 0.75),
        crown: status === 'dead' ? Math.round(rand(15, 30)) : Math.round(rand(45, 85)),
        dryBranches: status === 'dead' ? 6 : status === 'warn' ? 2 : Math.round(rand(0, 1)),
        yields,
        history,
        lastScan: null,
      })
    }
  }
  return trees
}

export function generateZones(): Zone[] {
  return Array.from({ length: ROWS }, (_, i) => ({
    id: i + 1,
    name: `Зона ${i + 1} · Ряд ${i + 1}`,
    on: false,
    moisture: Math.round(rand(28, 44)),
    fault: null,
  }))
}

export const SCENARIOS: Scenario[] = [
  {
    id: 1,
    name: 'Утренний полив',
    start: '05:00',
    end: '08:00',
    zones: [1, 2, 3, 4],
    volume: 41,
    enabled: true,
  },
  {
    id: 2,
    name: 'Вечерний доводчик',
    start: '20:30',
    end: '22:00',
    zones: [5, 6, 7, 8],
    volume: 26,
    enabled: false,
  },
  {
    id: 3,
    name: 'Полив молодых саженцев',
    start: '12:00',
    end: '13:00',
    zones: [2, 5],
    volume: 7,
    enabled: false,
  },
]

export const SENSORS = [
  { name: 'Мультиспектральная камера MS-5', detail: 'Красная и NIR-полосы, 5 Мп' },
  { name: 'Лидар LDS-30', detail: 'Плотность кроны, объём' },
  { name: 'Датчик захвата ряда', detail: 'Точность ведения ±3 см' },
  { name: 'GNSS-антенна RTK', detail: 'Позиционирование ±2,5 см' },
]

export const TRACTOR = 'Беларус 1523 + бортовой компьютер БК-7'
