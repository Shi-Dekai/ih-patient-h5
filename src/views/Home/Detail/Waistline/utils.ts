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
    waistline_value: '68.5',
})
