import type { ConfigCard } from '@src/store/types/config'
import { request } from '@src/utils/request'

const baseURL = import.meta.env.VITE_APP_API_URL_STANDARD

export const getConfigs = () =>
    request<ConfigCard[]>({
        baseURL,
        url: '/api/notice/template-config',
        method: 'get',
    })
