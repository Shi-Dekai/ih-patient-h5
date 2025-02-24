import { request } from '@src/utils/request'

const baseURL = import.meta.env.VITE_APP_API_URL_STANDARD

interface RemindListTemplateParamJson {
    detail: string
    measure: string
}

interface RemindList {
    notice_id: string
    template_param_json: RemindListTemplateParamJson
    is_read: number
    created_at: string
    template_id: string
}

interface RemindPaginate {
    current_page: number
    page_size: number
    total: number
}

interface Remind {
    list: RemindList[]
    paginate: RemindPaginate
}

export const getHealthyRemindList = (params: any) =>
    request<Remind>({
        baseURL,
        url: '/api/notice/tips-list',
        method: 'get',
        params,
    })

export const getHealthyRemindDetailMission = (data: any) =>
    request<Record<any, any>>({
        url: '/api/information/family-doctor-article',
        method: 'post',
        data,
    })
