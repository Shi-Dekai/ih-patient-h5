type BloodGlucoseScene = 'fasting' | 'post_meal' | 'bedtime' | 'unknown'
type MetricStatus = 'high' | 'low' | 'normal' | 'unknown'

export const getCurrentTimeValues = (): number[] => {
    const now = new Date()
    return [now.getHours(), now.getMinutes(), now.getSeconds()]
}

export const formatTimeValues = (values: number[]) => values.map(value => `${value}`.padStart(2, '0')).join(':')

export const parseTimeValues = (time?: string) => {
    if (!time)
        return getCurrentTimeValues()

    const [hour = 0, minute = 0, second = 0] = time.split(':').map(value => Number(value) || 0)
    return [hour, minute, second]
}

export const createMockRecognizeResult = () => ({
    blood_glucose: '6.8',
})

const normalizeNumber = (value?: number | string) => {
    const current = Number(value)
    return Number.isFinite(current) ? current : null
}

export const resolveBloodGlucoseScene = (title?: string): BloodGlucoseScene => {
    const current = `${title || ''}`

    if (current.includes('空腹'))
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
