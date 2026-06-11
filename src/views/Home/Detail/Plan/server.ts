import { contentApi, taskComponentApi } from '@src/api/modules/auth.ts'

export const getPlanDetail = (data: { instance_id: string }) =>
    taskComponentApi({
        url: '/v1/tcom/task/details',
        method: 'get',
        data,
    })

export const confirmPlanDetail = (data: any) =>
    taskComponentApi({
        url: '/v1/tcom/task/disposal',
        method: 'post',
        data,
    })

export const uploadFile = (data: any) =>
    contentApi({
        url: '/api/upload',
        method: 'post',
        data,
    })
