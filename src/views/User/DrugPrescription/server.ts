import { taskCenterApi } from '@src/api/modules/auth.ts'

export interface DrugPrescriptionItem {
    drug_name_spec: string
    usage_method: string
    dosage: string
    frequency: string
    start_date: string
    stop_date: string
}

export interface DrugPrescriptionParams {
    keyword?: string
}

export const getDrugPrescriptionList = (data: DrugPrescriptionParams = {}) =>
    taskCenterApi<DrugPrescriptionItem[]>({
        url: '/prescription-list',
        method: 'post',
        data,
    })
