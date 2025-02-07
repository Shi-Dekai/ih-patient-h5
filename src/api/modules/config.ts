import type { ConfigCard } from '@/store/types/config'
import { request } from '@/utils/request'

const baseURL = import.meta.env.VITE_APP_API_URL_STANDARD

export const getConfigs = () =>
    request<ConfigCard[]>({
        baseURL,
        url: '/api/notice/template-config',
        method: 'get',
    })
