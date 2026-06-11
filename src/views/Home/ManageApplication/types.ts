export type MainTabKey = 'apply' | 'records'
export type RecordStatus = 'pending' | 'approved' | 'rejected'
export type RecordFilter = 'all' | RecordStatus

export interface ApplyAddressValue {
    text: string
    curr_addr_prv_cd: string
    curr_addr_prv_nm: string
    curr_addr_cty_cd: string
    curr_addr_cty_nm: string
    curr_addr_cnty_cd: string
    curr_addr_cnty_nm: string
    curr_addr_twn_cd: string
    curr_addr_twn_nm: string
    curr_addr_vlg_cd: string
    curr_addr_vlg_nm: string
}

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
