import { taskCenterApi } from '@src/api/modules/auth.ts'

export interface DiagnosisProcessItem {
    vst_dt_tm?: string
    vst_tp_nm?: string
    mdc_org_cd?: string
    mdc_org_nm?: string
    vst_dpt_cd?: string
    vst_dpt_nm?: string
    vst_dct_cd?: string
    vst_dct_nm?: string
    vst_unq_id?: string
    diag_icd10_cd?: string
    diag_icd10_nm?: string
    diagnosis_type?: string
    [key: string]: any
}

export interface DiagnosisProcessParams {
    process_start_date?: string
    process_end_date?: string
    track_type?: string
    diagnosis_type?: string
}

export const getDiagnosisProcessList = (data: DiagnosisProcessParams) =>
    taskCenterApi<DiagnosisProcessItem[]>({
        url: '/diagnosis-process',
        method: 'post',
        data,
    })
