import { residentApi } from '@src/api/modules/auth.ts'

export interface IndicatorMonitorItem {
    title: string
    metric_id: string
    group_name?: string
    options?: {
        unit?: string
        reference_line?: Array<{
            title: string
            value: number
        }>
    }
}

export interface IndicatorTrendItem {
    date: string
    value: number | string
    tag?: string
    value_type?: number
}

export const getIndicatorMonitorList = () =>
    residentApi<{ items: IndicatorMonitorItem[] }>({
        url: '/v2/resident/resident-metric/monitor-list',
        method: 'get',
    })

export const getIndicatorTrendItems = (data: {
    metric_id: string
    date_range: [string, string]
}) =>
    residentApi<{ items: IndicatorTrendItem[] }>({
        url: '/v2/resident/resident-metric/monitor-trend-items',
        method: 'get',
        data,
        multiple: true,
    })
