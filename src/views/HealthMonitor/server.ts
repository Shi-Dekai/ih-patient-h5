import { request } from '@src/utils/request'

const baseURL = import.meta.env.VITE_APP_API_URL_STANDARD

type DataType = 'bld_prs' | 'fbg' | 'weight'

export interface StatisticData {
    name: string
    value: string
    time: string
    date: number
    tag: string
    value_type: number
}

export const getStatisticData = (params: { type: DataType }) =>
    request<StatisticData[][]>({
        baseURL,
        url: '/api/health-portrait/trend-chart',
        method: 'get',
        multiple: true,
        params,
    })

export const addRecordData = (data: {
    type: DataType
    [key: string]: any
}) =>
    request({
        baseURL,
        url: '/api/health-portrait/monitor-data',
        method: 'post',
        data,
    })
