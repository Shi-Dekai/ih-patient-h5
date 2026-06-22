import type { TransferReferralType, TransferStatus } from './server'

export const TRANSFER_TYPE_MAP: Record<TransferReferralType, string> = {
    0: '上转',
    1: '下转',
    2: '机构间平转',
}

export const TRANSFER_STATUS_MAP: Record<TransferStatus, string> = {
    0: '待处理',
    1: '已接收',
    2: '已拒收',
    3: '已反馈',
    9: '已作废',
}

export const TRANSFER_STATUS_CLASS: Record<TransferStatus, string> = {
    0: 'pending',
    1: 'received',
    2: 'rejected',
    3: 'feedback',
    9: 'invalid',
}

export const CRITICAL_STATUS_MAP: Record<0 | 1, string> = {
    0: '普通转诊',
    1: '紧急转诊',
}
