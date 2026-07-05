// EXPORTS: IAnalyticsKpi, IAnalyticsTrendPoint, MOCK_ANALYTICS_KPIS, MOCK_ANALYTICS_TRENDS
export interface IAnalyticsKpi {
  id: string
  label: string
  value: string
  change: number // percentage, positive = up, negative = down
}

export interface IAnalyticsTrendPoint {
  id: string
  date: string
  impressions: number
  gmv: number
}

export const MOCK_ANALYTICS_KPIS: IAnalyticsKpi[] = [
  { id: '1', label: '总曝光量', value: '2.4M', change: 12.5 },
  { id: '2', label: '总 GMV', value: '$186K', change: 8.3 },
  { id: '3', label: '活跃达人', value: '128', change: -2.1 },
]

export const MOCK_ANALYTICS_TRENDS: IAnalyticsTrendPoint[] = [
  { id: '1', date: '7月1日', impressions: 320000, gmv: 24500 },
  { id: '2', date: '7月8日', impressions: 410000, gmv: 31200 },
  { id: '3', date: '7月15日', impressions: 385000, gmv: 28900 },
]