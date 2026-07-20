import type { useStoreUser } from '@src/store/modules/user.ts'
import type { AcuteAttackRecord, AcuteAttackRequestParams } from './server'
import { dayjs } from '@src/utils/time.ts'

export type AcuteSeverity = 'mild' | 'moderate' | 'severe'

export const treatmentTypeMap: Record<number, { severity: AcuteSeverity, severityText: string, title: string }> = {
    1: { severity: 'mild', severityText: '轻度', title: '单独使用SABA治疗' },
    2: { severity: 'moderate', severityText: '中度', title: '门诊使用SABA和抗菌药物，加用或不加用口服糖皮质激素' },
    3: { severity: 'severe', severityText: '重度', title: '住院或急诊或ICU治疗' },
}

export const treatmentStatusMap: Record<number, string> = {
    10: '仍在治疗中',
    20: '治疗结束',
}

export const formatDate = (value?: string) => {
    if (!value)
        return '--'
    const date = dayjs(value)
    return date.isValid() ? date.format('YYYY-MM-DD') : value
}

export const getRecordId = (item: AcuteAttackRecord) => `${item.id || item.pk_id || ''}`

export const getTreatmentInfo = (item: AcuteAttackRecord) => {
    const fallback = treatmentTypeMap[Number(item.treatment_type)] || treatmentTypeMap[1]
    const sourceTitle = `${item.treatment_type_name || fallback.title}`
    const title = sourceTitle.replace(/[【[](?:轻度|中度|重度).*?[】\]]/g, '').trim() || fallback.title

    return { ...fallback, title }
}

export const getTreatmentStatus = (item: AcuteAttackRecord) =>
    `${item.treatment_status_name || treatmentStatusMap[Number(item.treatment_status)] || '--'}`

export const getAttackCauses = (value?: AcuteAttackRecord['attack_causes']): string[] => {
    if (!value)
        return []

    if (Array.isArray(value))
        return value.map(item => `${item?.name || ''}`.trim()).filter(Boolean)

    try {
        const parsedValue = JSON.parse(value)
        if (Array.isArray(parsedValue))
            return parsedValue.map(item => `${typeof item === 'string' ? item : item?.name || ''}`.trim()).filter(Boolean)
    }
    catch {}

    return value.split(/[;,；，、]/).map(item => item.trim()).filter(Boolean)
}

export const getAcuteAttackRequestParams = (storeUser: ReturnType<typeof useStoreUser>): AcuteAttackRequestParams => {
    const patientId = `${storeUser.manageInfo.user_id || storeUser.user.account_id || storeUser.user.member_id || ''}`.trim()

    return {
        empi: patientId,
        patient_id: patientId,
        user_id: patientId,
        project_id: storeUser.manageInfo.project_id,
        user_project_id: storeUser.manageInfo.user_project_id,
    }
}
