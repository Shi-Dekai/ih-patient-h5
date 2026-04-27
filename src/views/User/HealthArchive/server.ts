import { residentApi } from '@src/api/modules/auth.ts'

export interface ResidentArchiveMetadata {
    color?: string
    explanation?: string
    label?: string
    level?: string
    name?: string
    value?: string | number | null
    ['value.variant']?: string | number | null
}

export interface ResidentArchiveColumn {
    id: string
    column: string
    name: string
    type: string
    unit?: string
    value?: string | number | string[] | null
    ['value.variant']?: string | number | string[] | null
    metadata?: ResidentArchiveMetadata[]
    explanation?: string
    explanation_level?: string
    mixed?: number
    readonly?: boolean
    required?: number
    _is_show?: number
}

export interface ResidentArchiveSection {
    id: string
    name: string
    columns: ResidentArchiveColumn[]
}

export const residentArchiveInfoGet = (params: any) =>
    residentApi<any>({
        url: '/v2/resident/resident-archive/info',
        method: 'get',
        params,
    })

export const residentArchiveUpdateInfo = (data: any) =>
    residentApi<any>({
        url: '/v2/resident/resident-archive/update-info',
        method: 'post',
        data,
    })
