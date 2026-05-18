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

export interface TaskInfoGistItem {
    id: string
    task_type: number
    task_status: number
    link_id: string
    task_desc: string
    gmt_created: string
    gmt_modified: string
}

export interface TaskInfoGist {
    total: string
    list: TaskInfoGistItem[]
    page_num: number
    page_size: number
    size: number
    start_row: string
    end_row: string
    pages: number
    pre_page: number
    next_page: number
    is_first_page: boolean
    is_last_page: boolean
    has_previous_page: boolean
    has_next_page: boolean
    navigate_pages: number
    navigatepage_nums: number[]
    navigate_first_page: number
    navigate_last_page: number
}

export interface WeeklyReviewContent {
    content: string
}

export interface WeeklyReviewConfigItem {
    field_code: string
    field_name: string
    group?: string
    group_name?: string
    unit?: string
    target_unit_cn?: string
    is_default?: string | number | boolean
}

export interface WeeklyReviewConfigGroup {
    group_name: string
    items: WeeklyReviewConfigItem[]
}

export interface WeeklyReviewConfig {
    config: WeeklyReviewConfigGroup[]
}

export const getManageProject = (data: any) =>
    taskCenterApi<ManageProject>({
        url: '/target/info',
        method: 'post',
        data,
    })

export const getTaskInfoGist = (data: any) =>
    taskCenterApi<TaskInfoGist>({
        url: '/taskInfo/list',
        method: 'post',
        data,
    })

export const getWeeklyReviewContent = (data: any) =>
    taskCenterApi<WeeklyReviewContent>({
        url: '/taskInfo/getWeeklyContent',
        method: 'post',
        data,
    })

export const getWeeklyReviewConfig = (data: any) =>
    taskCenterApi<WeeklyReviewConfig>({
        url: '/taskInfo/getWeekConfig',
        method: 'post',
        data,
    })
