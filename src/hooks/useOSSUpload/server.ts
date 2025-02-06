import { request } from '@src/utils/request'

export interface ConfigParams { ext: string, type: string }

export const getOSSConfig = (data: ConfigParams) =>
    request<Record<string, any>>({
        url: '/api/driver/login',
        method: 'post',
        data,
    })
