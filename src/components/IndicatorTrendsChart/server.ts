import { residentApi, taskComponentApi } from '@src/api/modules/auth.ts'

export interface IndicatorTrendItem {
    date: string
    value: number | string
    tag?: string
    value_type?: number
}

export interface IndicatorTrendResponse {
    items?: IndicatorTrendItem[]
}

export const getIndicatorTrendsDetail = (data: Record<string, any>) =>
    residentApi<IndicatorTrendResponse>({
        url: '/taskInfo/detail',
        method: 'get',
        data,
        multiple: true,
    })

export const getMetricTrendItems = (data: Record<string, any>) =>
    taskComponentApi<IndicatorTrendResponse>({
        url: '/v1/tcom/task/metric-trend-items',
        method: 'get',
        data,
        multiple: true,
    })

export const normalizeIndicatorTrendResponse = (response: any): IndicatorTrendItem[] => {
    const list = response?.data?.items
        || response?.data?.data?.items
        || response?.data?.data
        || response?.items
        || []

    return Array.isArray(list) ? list : []
}
