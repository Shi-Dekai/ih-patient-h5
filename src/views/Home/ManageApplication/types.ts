export type MainTabKey = 'apply' | 'records'
export type RecordStatus = 'pending' | 'approved' | 'rejected'
export type RecordFilter = 'all' | RecordStatus

export interface ApplyRecordItem {
    id: string
    createdAt: string
    name: string
    phone: string
    note: string
    status: RecordStatus
    rejectReason?: string
}

export interface ArchiveProfile {
    name: string
    accountId: string
    phone: string
    gender: string
    birthDate: string
}
