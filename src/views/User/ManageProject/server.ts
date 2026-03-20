import { taskCenterApi } from '@src/api/modules/auth.ts'

interface ManageProjectTargetItems {
    data_type: string
    id: number
    manager_id: string
    manager_name: string
    remark: string
    target_field_code: string
    target_field_name: string
    target_id: number
    target_name: string
    target_unit_cn: string
    target_unit_en: string
    target_val: string
}

export interface ManageProject {
    base_date: string
    execute_cycle: number
    manager_name: string
    manager_time: string
    split_flag: number
    target_desc: string
    target_items: ManageProjectTargetItems
}

export const getManageProject = (data: any) =>
    taskCenterApi<ManageProject>({
        url: '/target/info',
        method: 'post',
        data,
    })
