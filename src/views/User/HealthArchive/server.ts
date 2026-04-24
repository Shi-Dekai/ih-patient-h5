import { residentArchiveInfoGet as residentArchiveInfoRequest } from '@src/views/Home/server.ts'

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

export interface ResidentArchiveResponse {
    message: string
    code: number
    data: ResidentArchiveSection[]
}

export const residentArchiveInfoGet = (data: Record<string, any>) => residentArchiveInfoRequest(data)
