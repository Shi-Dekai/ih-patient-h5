import { request } from '@src/utils/request'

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
        url: '/api/health-portrait/monitor-data',
        method: 'post',
        data,
    })
