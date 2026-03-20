import type { EVALUATION_STATUS } from '@src/views/User/PersonalizedAssessment/dict.ts'
import { taskCenterApi } from '@src/api/modules/auth.ts'

export interface Evaluation {
    biz_code: string
    com_resource_id: string
    com_type: number
    component_id: number
    dimension: number
    eval_id: number
    eval_name: string
    eval_result: string
    eval_result_param: string
    executor_type: number
    finish_time: string
    gmt_created: string
    is_must: number
    operator: string
    patient_id: string
    patient_name: string
    status: keyof typeof EVALUATION_STATUS.label
}

export const getEvaluationList = (data: any) =>
    taskCenterApi<Evaluation[]>({
        url: '/evaluation/List',
        method: 'post',
        data,
    })
