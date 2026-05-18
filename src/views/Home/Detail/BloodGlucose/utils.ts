type BloodGlucoseScene = 'fasting' | 'post_meal' | 'bedtime' | 'unknown'
type MetricStatus = 'high' | 'low' | 'normal' | 'unknown'

export { formatTimeValues, getCurrentTimeValues, parseTimeValues } from '@src/views/Home/Detail/shared/utils/punchTime.ts'

export const createMockRecognizeResult = () => ({
    blood_glucose: '6.8',
})

const normalizeNumber = (value?: number | string) => {
    const current = Number(value)
    return Number.isFinite(current) ? current : null
}

export const resolveBloodGlucoseScene = (title?: string): BloodGlucoseScene => {
    const current = `${title || ''}`

    if (['空腹', '凌晨', '早餐前', '午餐前', '晚餐前', '餐前'].some(keyword => current.includes(keyword)))
        return 'fasting'

    if (['早餐后', '午餐后', '晚餐后', '餐后'].some(keyword => current.includes(keyword)))
        return 'post_meal'

    if (current.includes('睡前') || current.includes('入睡前'))
        return 'bedtime'

    return 'unknown'
}

export const getBloodGlucoseMetricStatus = (value?: number | string, title?: string): MetricStatus => {
    const current = normalizeNumber(value)
    if (current === null)
        return 'unknown'

    const scene = resolveBloodGlucoseScene(title)

    if (current < 3.9)
        return 'low'

    if (scene === 'fasting') {
        if (current >= 6.1)
            return 'high'
        return 'normal'
    }

    if (scene === 'post_meal' || scene === 'bedtime') {
        if (current >= 7.8)
            return 'high'
        return 'normal'
    }

    return 'unknown'
}

export const getBloodGlucoseAlertState = (value?: number | string, title?: string) => {
    const metricStatus = getBloodGlucoseMetricStatus(value, title)
    const abnormalStatus = metricStatus === 'high' || metricStatus === 'low' ? metricStatus : 'normal'

    return {
        metricStatus,
        hasAbnormal: abnormalStatus !== 'normal',
        alertText: abnormalStatus === 'normal' ? '' : `您本次血糖偏${abnormalStatus === 'high' ? '高' : '低'}，建议保持规律作息，持续监测；`,
    }
}
