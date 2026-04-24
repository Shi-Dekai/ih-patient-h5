import { taskCenterApi } from '@src/api/modules/auth.ts'

export interface DiseaseRiskAssessmentItem {
    eval_id: number
    eval_name: string
    gmt_created: string
    status: number
    finish_time: string
    eval_result: string
    eval_result_param: string
    component_id: number
}

export interface ComponentOption {
    label: string
    value: number
}

export const evaluationListDisease = (data: any) =>
    taskCenterApi<{
        data: DiseaseRiskAssessmentItem[]
    }>({
        url: '/patient/evaluation/risk/list',
        method: 'post',
        data,
    })

export const getListByDiseaseNo = (data: any) =>
    taskCenterApi({
        url: '/component/listByDiseaseNo',
        method: 'post',
        data,
    })
