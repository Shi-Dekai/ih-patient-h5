import type { EVALUATION_STATUS } from '@src/views/User/PersonalizedAssessment/dict.ts'
import { taskCenterApi, taskComponentApi } from '@src/api/modules/auth.ts'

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

export interface GetEvaluationListParams {
    stage: 0 | 9
    [key: string]: any
}

export interface PatientProjInfo {
    project_id: string
    user_project_id: string
    user_plan_id: string
    user_relation_plan_id: string
    base_eva_id: string
    end_eva_id: string
    start_time: string
    end_time: string
}

export interface BaseEvaluationReportAbnormalItem {
    code?: string
    hint?: string
    name?: string
    unit?: string
    value?: string
}

export interface EvaluationReportMetricTrendItem {
    date?: string
    datetime?: string
    record_date?: string
    create_time?: string
    value?: string | number
}

export interface EvaluationReportMetricItem {
    metric_id?: string
    title?: string
    target_field_name?: string
    target_name?: string
    sort?: number
    items?: EvaluationReportMetricTrendItem[]
    eval_items?: EvaluationReportMetricTrendItem[]
    trend_items?: EvaluationReportMetricTrendItem[]
    trendItems?: EvaluationReportMetricTrendItem[]
    list?: EvaluationReportMetricTrendItem[]
    data?: EvaluationReportMetricTrendItem[]
}

export interface EvaluationReportDetail {
    patient_name?: string
    patientName?: string
    gender?: string | number
    age?: string | number
    department?: string
    department_name?: string
    dept_name?: string
    diagnosis?: string
    diagnosis_name?: string
    diag_name?: string
    disease_name?: string
    manager_name?: string
    managerName?: string
    evaluator?: string
    evaluator_name?: string
    doctor_opinion?: string
    doctorOpinion?: string
    content?: string
    summary?: string
    create_time?: string
    createTime?: string
    report_time?: string
    reportTime?: string
    abnormal_items?: BaseEvaluationReportAbnormalItem[]
    abnormalItems?: BaseEvaluationReportAbnormalItem[]
    eval_items?: EvaluationReportMetricItem[]
    evalItems?: EvaluationReportMetricItem[]
    extra_info?: {
        department?: string
        eval_items?: EvaluationReportMetricItem[]
        evalItems?: EvaluationReportMetricItem[]
    } | EvaluationReportMetricItem[]
    extraInfo?: {
        department?: string
        eval_items?: EvaluationReportMetricItem[]
        evalItems?: EvaluationReportMetricItem[]
    } | EvaluationReportMetricItem[]
}

export const patientProjGet = () =>
    taskCenterApi<PatientProjInfo>({
        url: '/patient/queryPatientProj',
        method: 'post',
    })

export const getEvaluationList = (data: GetEvaluationListParams) =>
    taskCenterApi<Evaluation[]>({
        url: '/patient/evaluation/List',
        method: 'post',
        data,
    })

export const baseEvaluationReportGetById = (data: any) =>
    taskCenterApi<EvaluationReportDetail>({
        url: '/report/evaluation/base/getById',
        method: 'post',
        data,
    })

export const endEvaluationReportGetById = (data: any) =>
    taskCenterApi<EvaluationReportDetail>({
        url: '/report/evaluation/end/getById',
        method: 'post',
        data,
    })

export const getEvaluationSubmit = (data: any) =>
    taskComponentApi<{ answer_url: string }>({
        url: '/v1/ecom/instance/touch',
        method: 'post',
        data,
    })

export const getEvaluationResult = (data: any) =>
    taskComponentApi<{ result_url: string }>({
        url: '/v1/ecom/instance/result',
        method: 'get',
        data,
    })

export const createInstanceId = (data: any) =>
    taskComponentApi<{ instance_id: string }>({
        url: '/v1/ecom/instance/create',
        method: 'post',
        data,
    })

export const relatedInstanceId = (data: any) =>
    taskCenterApi({
        url: '/patient/evaluation/updateComResourceId',
        method: 'post',
        data,
    })
