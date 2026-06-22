import type { TransferListItem } from './server'
import { CRITICAL_STATUS_MAP, TRANSFER_STATUS_CLASS, TRANSFER_STATUS_MAP, TRANSFER_TYPE_MAP } from './constants'

export const EMPTY_TEXT = '--'

export const getText = (...values: unknown[]) =>
    values
        .map(value => `${value ?? ''}`.trim())
        .find(Boolean)
        || EMPTY_TEXT

export const formatSex = (value: unknown) => {
    const text = `${value ?? ''}`.trim()
    if (text === '1')
        return '男'
    if (text === '2')
        return '女'
    return text || EMPTY_TEXT
}

export const formatAge = (value: unknown) => {
    const text = `${value ?? ''}`.trim()
    return text ? `${text}岁` : EMPTY_TEXT
}

export const formatPatientBase = (item: TransferListItem) => [
    getText(item.patient_name, item.patient_name_str),
    formatSex(item.sex),
    formatAge(item.age),
]

export const getTransferTypeText = (item: TransferListItem) =>
    item.referral_type === 0 || item.referral_type === 1 || item.referral_type === 2
        ? TRANSFER_TYPE_MAP[item.referral_type]
        : EMPTY_TEXT

export const getTransferStatusText = (item: TransferListItem) =>
    item.status === 0 || item.status === 1 || item.status === 2 || item.status === 3 || item.status === 9
        ? TRANSFER_STATUS_MAP[item.status]
        : EMPTY_TEXT

export const getTransferStatusClass = (item: TransferListItem) =>
    item.status === 0 || item.status === 1 || item.status === 2 || item.status === 3 || item.status === 9
        ? TRANSFER_STATUS_CLASS[item.status]
        : 'pending'

export const getCriticalText = (item: TransferListItem) =>
    item.is_critical === 1 ? CRITICAL_STATUS_MAP[1] : CRITICAL_STATUS_MAP[0]

export const getOutReason = (item: TransferListItem) =>
    getText(item.out_reason_other, item.out_reason)

export const getListApplyInfo = (item: TransferListItem) =>
    [item.source_org_name, item.source_dep_name || item.target_dep_name, item.source_doctor_name]
        .map(value => `${value ?? ''}`.trim())
        .filter(Boolean)
        .join(' | ')
        || EMPTY_TEXT

export const getTargetInfo = (item: TransferListItem) =>
    [item.target_org_name, item.target_dep_name, item.target_doctor_name]
        .map(value => `${value ?? ''}`.trim())
        .filter(Boolean)
        .join(' | ')
        || EMPTY_TEXT

export const parseImageList = (value: TransferListItem['case_file']) => {
    if (Array.isArray(value))
        return value.filter(Boolean)
    if (!value)
        return []

    try {
        const parsed = JSON.parse(value)
        return Array.isArray(parsed) ? parsed.filter(Boolean) : []
    } catch {
        return []
    }
}
