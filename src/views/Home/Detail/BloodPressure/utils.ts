import { dayjs } from '@src/utils/time.ts'

export { formatTimeValues, getCurrentTimeValues, parseTimeValues } from '@src/views/Home/Detail/shared/utils/punchTime.ts'

export type PickerDateValue = [number, number, number]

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
