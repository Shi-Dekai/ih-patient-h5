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

export interface DiseaseRiskAssessmentComponentItem {
    component_id: string
    biz_component_id: string
    com_name: string
    com_short_name: string
    alias_name: string | null
    com_type: number
    remark: string
    question_code: string | null
    dimension: number
    com_kind: number
    com_status: number
    executor_type: number
    is_feedback: number
    front_url: string | null
    backend_class_name: string | null
    is_schedule_alert: number | null
    is_expired_alert: number | null
    ext_task_table_flag: number | null
    auto_type: number | null
    create_by: string | null
    create_time: string
}

export interface ComponentOption {
    label: string
    value: number | string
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
    taskCenterApi<DiseaseRiskAssessmentComponentItem[] | { data: DiseaseRiskAssessmentComponentItem[] }>({
        url: '/component/listByDiseaseNo',
        method: 'post',
        data,
    })
