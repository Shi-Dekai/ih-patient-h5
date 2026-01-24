import type { ConfigCard } from '@src/store/types/config'
import { request } from '@src/utils/request'

export const getConfigs = () =>
    request<ConfigCard[]>({
        url: '/api/notice/template-config',
        method: 'get',
    })
