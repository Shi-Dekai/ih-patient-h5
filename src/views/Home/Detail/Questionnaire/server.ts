import { taskComponentApi } from '@src/api/modules/auth.ts'

export const getQuestionnaireDetail = (data: { instance_id: string }) =>
    taskComponentApi<{ answer_url: string }>({
        url: '/comsrv/questionnaire/answer',
        method: 'get',
        data,
    })

export const getQuestionnaireSubmit = (data: { instance_id: string }) =>
    taskComponentApi({
        url: '/v1/tcom/instance/touch',
        method: 'post',
        data,
    })
