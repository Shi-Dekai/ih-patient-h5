import { TASK_STATUS } from '@src/views/Home/dict.ts'

export interface BloodPressureRecordData {
    task_id: string
    systolic_pressure: string
    diastolic_pressure: string
    measure_time: string
    image_url?: string
}

export const getBloodPressureRecord = async (params: {
    taskId: string
    status?: string | number
    mockResult?: string | number
}): Promise<{ data: BloodPressureRecordData | null }> => {
    const shouldMockResult = Number(params.mockResult) === 1 || Number(params.status) === TASK_STATUS.COMPLETED

    if (!shouldMockResult) {
        return Promise.resolve({ data: null })
    }

    return Promise.resolve({
        data: {
            task_id: params.taskId,
            systolic_pressure: '127',
            diastolic_pressure: '80',
            measure_time: '08:00:00',
        },
    })
}

export const submitBloodPressureRecord = async (data: BloodPressureRecordData): Promise<{ data: BloodPressureRecordData }> =>
    Promise.resolve({ data })
