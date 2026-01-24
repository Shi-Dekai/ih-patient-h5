import { taskComponentApi } from '@src/api/modules/auth.ts'

export const getMissionDetail = (data: { instance_id: string }) =>
    taskComponentApi({
        url: '/comsrv/health-education/content',
        method: 'get',
        data,
    })

export const confirmMissionDetail = (data: { instance_id: string }) =>
    taskComponentApi({
        url: '/v1/tcom/task/punch',
        method: 'post',
        data,
    })
