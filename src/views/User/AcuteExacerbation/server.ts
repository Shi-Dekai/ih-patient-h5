import { taskCenterApi } from '@src/api/modules/auth.ts'

export interface AcuteAttackCause {
    id?: number
    name?: string
}

export interface AcuteAttackRecord {
    id?: number | string
    pk_id?: number | string
    attack_causes?: AcuteAttackCause[] | string
    attack_date?: string
    data_source?: number
    data_source_name?: string
    treatment_end_date?: string
    treatment_start_date?: string
    treatment_status?: number
    treatment_status_name?: string
    treatment_type?: number
    treatment_type_name?: string
    [key: string]: unknown
}

export interface AcuteAttackStatistic {
    mild_count: number
    moderate_count: number
    severe_count: number
    total_count: number
}

export interface AcuteAttackRequestParams {
    empi?: string
    patient_id?: string
    user_id?: string
    project_id?: string | number
    user_project_id?: string | number
    page_num?: number
    page_size?: number
    [key: string]: unknown
}

interface AcuteAttackPage {
    list?: AcuteAttackRecord[]
    total?: number | string
    data?: AcuteAttackPage | AcuteAttackRecord[]
}

interface AcuteAttackStatisticResponse extends Partial<AcuteAttackStatistic> {
    data?: AcuteAttackStatisticResponse
}

const normalizePage = (value?: AcuteAttackPage | AcuteAttackRecord[]): { list: AcuteAttackRecord[], total: number } => {
    if (Array.isArray(value)) {
        const list = value.map(item => ({ ...item, id: item.id || item.pk_id }))
        return { list, total: list.length }
    }

    if (!value)
        return { list: [], total: 0 }

    if (Array.isArray(value.list)) {
        const list = value.list.map(item => ({ ...item, id: item.id || item.pk_id }))
        return { list, total: Number(value.total) || list.length }
    }

    return normalizePage(value.data)
}

const normalizeStatistic = (value?: AcuteAttackStatisticResponse): AcuteAttackStatistic => {
    const source = value?.data || value || {}

    return {
        mild_count: Number(source.mild_count) || 0,
        moderate_count: Number(source.moderate_count) || 0,
        severe_count: Number(source.severe_count) || 0,
        total_count: Number(source.total_count) || 0,
    }
}

export const getAcuteAttackPage = async (data: AcuteAttackRequestParams) => {
    const { page, size, per_page, ...requestData } = data
    const result = await taskCenterApi<AcuteAttackPage | AcuteAttackRecord[]>({
        url: '/patient/acute/attack/page',
        method: 'post',
        data: {
            ...requestData,
            page_num: Number(requestData.page_num || page) || 1,
            page_size: Number(requestData.page_size || per_page || size) || 14,
        },
    })

    return {
        ...result,
        data: normalizePage(result.data),
    }
}

export const getAcuteAttackStatistic = async (data: AcuteAttackRequestParams) => {
    const result = await taskCenterApi<AcuteAttackStatisticResponse>({
        url: '/patient/acute/attack/attack-static',
        method: 'post',
        data,
    })

    return {
        ...result,
        data: normalizeStatistic(result.data),
    }
}
