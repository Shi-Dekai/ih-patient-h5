import type { BloodPressureRecordData } from '@src/views/Home/Detail/BloodPressure/server.ts'
import { dayjs } from '@src/utils/time.ts'

export type PickerDateValue = [number, number, number]

export interface TrendSourceItem {
    fullDate: string
    systolic: number
    diastolic: number
    tag?: string
}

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

export const createTrendSource = (data?: Partial<BloodPressureRecordData>): TrendSourceItem[] => {
    const today = dayjs()
    const defaultTrend = [
        { systolic: 124, diastolic: 78 },
        { systolic: 129, diastolic: 81 },
        { systolic: 126, diastolic: 79 },
        { systolic: 132, diastolic: 84 },
        { systolic: 128, diastolic: 80 },
        { systolic: 130, diastolic: 82 },
        {
            systolic: Number(data?.systolic_pressure) || 127,
            diastolic: Number(data?.diastolic_pressure) || 80,
            tag: '最近一次',
        },
    ]

    return defaultTrend.map((item, index) => ({
        fullDate: today.subtract(defaultTrend.length - index - 1, 'day').format('YYYY-MM-DD'),
        systolic: item.systolic,
        diastolic: item.diastolic,
        tag: item.tag,
    }))
}
