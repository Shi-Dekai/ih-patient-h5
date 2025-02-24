import { request } from '@src/utils/request'

const baseURL = import.meta.env.VITE_APP_API_URL_STANDARD

export interface HealthyResult {
    score: string
    score_content: string
    bld_prs: string
    fbg: string
    physique: string
    has_filed: number
}

export const getHealthyResult = (params: { year?: number }) =>
    request<HealthyResult>({
        baseURL,
        url: '/api/health-portrait/health-score',
        method: 'get',
        params,
    })
