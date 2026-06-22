import type { IndicatorTrendItem } from '@src/components/IndicatorTrendsChart/server.ts'
import { dayjs } from '@src/utils/time.ts'

export interface PulseOximetryResultData {
    punch_time?: string
    value?: number | string
}

export interface MetricStats {
    max: string
    min: string
    avg: string
}

export const normalizeResultData = (resultData?: PulseOximetryResultData | null) => ({
    value: `${resultData?.value ?? ''}`.trim(),
    measure_time: resultData?.punch_time ? dayjs(resultData.punch_time).format('HH:mm:ss') : '',
})

export const formatMetricNumber = (value?: number | string | null) => {
    const numberValue = Number(value)
    if (!Number.isFinite(numberValue))
        return ''

    return numberValue.toFixed(2).replace(/\.?0+$/, '')
}

export const toMetricValueList = (data: IndicatorTrendItem[][]) =>
    (data[0] || [])
        .map(item => Number(item.value))
        .filter(value => Number.isFinite(value))

export const createMetricStats = (data: IndicatorTrendItem[][]): MetricStats => {
    const values = toMetricValueList(data)
    if (!values.length)
        return { max: '--', min: '--', avg: '--' }

    const total = values.reduce((sum, value) => sum + value, 0)
    return {
        max: formatMetricNumber(Math.max(...values)) || '--',
        min: formatMetricNumber(Math.min(...values)) || '--',
        avg: formatMetricNumber(total / values.length) || '--',
    }
}

export const pickLatestMetricItem = (data: IndicatorTrendItem[][]) => {
    const list = [...(data[0] || [])]
    if (!list.length)
        return null

    return list.sort((left, right) => dayjs(right.date).valueOf() - dayjs(left.date).valueOf())[0]
}

export const formatLatestTime = (time?: string) => time ? dayjs(time).format('MM-DD HH:mm') : ''

export { formatTimeValues, getCurrentTimeValues, parseTimeValues } from '@src/views/Home/Detail/shared/utils/punchTime.ts'
