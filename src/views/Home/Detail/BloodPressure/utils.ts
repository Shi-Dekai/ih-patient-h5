import { dayjs } from '@src/utils/time.ts'

export type PickerDateValue = [number, number, number]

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

export const createPickerValue = (date: dayjs.ConfigType): PickerDateValue => {
    const current = dayjs(date)
    return [current.year(), current.month() + 1, current.date()]
}

export const formatPickerValue = (value?: number[]) =>
    Array.isArray(value) && value.length === 3
        ? `${value[0]}-${String(value[1]).padStart(2, '0')}-${String(value[2]).padStart(2, '0')}`
        : ''

export const createMockRecognizeResult = () => ({
    systolic_pressure: '127',
    diastolic_pressure: '80',
})

const normalizeNumber = (value?: number | string) => {
    const current = Number(value)
    return Number.isFinite(current) ? current : null
}

export const getBloodPressureMetricStatus = (value?: number | string, type?: 'systolic' | 'diastolic'): MetricStatus => {
    const current = normalizeNumber(value)
    if (current === null || !type)
        return 'unknown'

    if (type === 'systolic') {
        if (current < 90)
            return 'low'
        if (current >= 140)
            return 'high'
        return 'normal'
    }

    if (current < 60)
        return 'low'
    if (current >= 90)
        return 'high'
    return 'normal'
}

export const getBloodPressureAlertState = (systolic?: number | string, diastolic?: number | string) => {
    const systolicStatus = getBloodPressureMetricStatus(systolic, 'systolic')
    const diastolicStatus = getBloodPressureMetricStatus(diastolic, 'diastolic')
    const statuses = [systolicStatus, diastolicStatus]
    const overallStatus = statuses.includes('high')
        ? 'high'
        : statuses.includes('low')
            ? 'low'
            : 'normal'

    return {
        systolicStatus,
        diastolicStatus,
        overallStatus,
        hasAbnormal: overallStatus !== 'normal',
        alertText: overallStatus === 'normal' ? '' : `您本次血压偏${overallStatus === 'high' ? '高' : '低'}，建议保持规律作息，持续监测；`,
    }
}
