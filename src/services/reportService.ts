import { useDemoStore } from '../stores/demoStore'
import { SAMPLE_REPORTS } from './sampleData'
import type { MonthlyReport } from './types'
import { ServiceError } from './decisionsApi'

export async function listReportYears(): Promise<number[]> {
  // TODO(Decisions): "List Monthly Report Years" flow (published reports only, BRD §5.4).
  return [...new Set(SAMPLE_REPORTS.map((r) => r.year))].sort((a, b) => b - a)
}

export async function listMonthlyReports(year: number): Promise<MonthlyReport[]> {
  // TODO(Decisions): "List Monthly Reports" flow filtered by year, newest month first.
  const { dataState } = useDemoStore.getState()
  await new Promise((r) => setTimeout(r, dataState === 'slow' ? 2000 : 150))
  if (dataState === 'error') throw new ServiceError('Monthly reports could not be loaded. Please try again.')
  if (dataState === 'empty') return []
  return SAMPLE_REPORTS.filter((r) => r.year === year)
}

export function getReport(id: string): MonthlyReport | undefined {
  return SAMPLE_REPORTS.find((r) => r.id === id)
}
