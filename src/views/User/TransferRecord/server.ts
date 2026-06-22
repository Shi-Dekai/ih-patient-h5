import { taskCenterApi } from '@src/api/modules/auth.ts'

export type TransferReferralType = 0 | 1 | 2
export type TransferStatus = 0 | 1 | 2 | 3 | 9

export interface TransferListQuery {
    page_num?: number
    page_size?: number
}

export interface TransferListItem {
    id: string
    patient_id?: string
    patient_name?: string
    sex?: string | number
    age?: string | number
    mobile?: string
    diagnose?: string
    is_critical?: 0 | 1
    referral_type?: TransferReferralType
    referral_category?: 0 | 1 | 2 | string | number
    out_reason?: string
    out_reason_other?: string
    source_org_name?: string
    source_dep_name?: string
    source_doctor_name?: string
    source_doctor_mobile?: string
    apply_time?: string
    target_org_name?: string
    target_dep_name?: string
    target_doctor_name?: string
    status?: TransferStatus
    handle_time?: string
    refuse_reason?: string
    refuse_reason_other?: string
    case_file?: string | string[]
    case_summary?: string
    gmt_created?: string
    gmt_modified?: string
    update_by?: string
    mobile_str?: string
    patient_name_str?: string
    admission_status?: null | number
    [key: string]: any
}

export interface TransferListData {
    list: TransferListItem[]
    total: number
}

interface RelayListResponse {
    list?: TransferListItem[]
    total?: number
}

export const getTransferRecordList = async (data: TransferListQuery) => {
    const result = await taskCenterApi<TransferListItem[] | RelayListResponse>({
        url: '/twoWay/referral/getPatientReferral',
        method: 'post',
        data,
    })

    const rawData = result.data
    const list = Array.isArray(rawData) ? rawData : rawData?.list || []

    return {
        ...result,
        data: {
            list,
            total: Array.isArray(rawData) ? rawData.length : rawData?.total || list.length,
        },
    }
}

export const getTransferRecordDetail = (data: { id: string }) =>
    taskCenterApi<TransferListItem>({
        url: '/twoWay/referral/info',
        method: 'get',
        data,
    })
