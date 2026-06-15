import type { TASK_STATUS } from '@src/views/Home/dict.ts'
import { contentApi, crowdKitApi, medicalApi, residentApi, resourceApi, taskCenterApi, taskComponentApi } from '@src/api/modules/auth.ts'

interface TaskListListBizParams {
    biz_com_id: string
    biz_link_id: string
    chart_type: string
    date: string
    message_id: string
    patient_id: string
    target_name: string
    target_trend: string
    target_value: string
    task_id: string
}

interface TaskListListOptions {
    id: string
    caption: string
    style: string
    type: string
    url: string
    hidden: any[]
}

interface TaskListList {
    id: string
    task_name: string
    manager_name: string
    real_name: string
    age: string
    gender: string
    status: number
    id_crd_no: string
    slf_tel_no: string
    biz_com_id: string
    com_resource_id: any
    com_type: string
    com_name: string
    biz_params: TaskListListBizParams
    com_id: string
    user_id: string
    cur_addr: string
    org_code: string
    org_name: any
    hid: any
    hname: any
    hlth_lvl: string
    plan_time: string
    real_time: any
    close_time: any
    close_reason: any
    close_reason_text: any
    close_reason_desc: any
    options: TaskListListOptions
    remark: string
    link_id: string
}

export interface TaskList {
    total: string
    list: TaskListList[]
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

export const getTaskList = (data: any) =>
    taskCenterApi<TaskList>({
        url: '/taskManager/scheduleList',
        method: 'post',
        data,
    })

export const getTaskCount = (data: any) =>
    taskCenterApi<Record<keyof typeof TASK_STATUS.label, string>>({
        url: '/taskManager/scheduleStatusTab',
        method: 'post',
        data,
    })

export interface TaskInfo {
    project_id: number
    user_project_id: number
    user_id: string
    base_date: string
    finish_time: string
    manager_name: string
    manager_time: string
    plan_status: number
    manage_path: number
}

export const getTaskInfo = (data: any) =>
    taskCenterApi<TaskInfo>({
        url: '/patient/schedule/plan',
        method: 'post',
        data,
    })

export const getTaskStatus = (data: any) =>
    taskCenterApi<TaskList>({
        url: '/taskManager/scheduleList?status',
        method: 'post',
        data,
    })

export const getRecipeList = (data: any) =>
    contentApi<any>({
        url: '/foodRecipes/page',
        method: 'post',
        data,
    })

export const getExerciseList = (data: any) =>
    contentApi<any>({
        url: '/exercise-type/page',
        method: 'post',
        data,
    })

export const uploadBase64 = (data: any) =>
    taskComponentApi<any>({
        url: '/v1/utils/file/upload-base64',
        method: 'post',
        data,
    })

export const dietTaskDetailsGet = (params: any) =>
    taskComponentApi<any>({
        url: '/comsrv/diet-prescription-v2/day-nutritional-intake',
        method: 'post',
        data: params,
    })

export const nextMealSuggestionsGet = (data: any) =>
    taskComponentApi<any>({
        url: '/comsrv/diet-prescription-v2/next-meal-suggestions',
        method: 'post',
        data,
    })

export const exerciseModePageGet = (data: any) =>
    contentApi<any>({
        url: '/exercise-type/page',
        method: 'post',
        data,
    })

export const healthSiteListGet = (params: any) =>
    medicalApi<any>({
        url: '/custom/health-site/list',
        method: 'get',
        params,
    })

export const manageApplyRecordGet = (data: any) =>
    crowdKitApi<any>({
        url: '/patient-manage-apply/my-page',
        method: 'post',
        data,
    })

export const areaTreeNodeGet = (data: any) =>
    taskCenterApi<any>({
        url: '/platform/getAreaTreeNode',
        method: 'post',
        data,
    })

export const areaTreeGet = (data: any) =>
    resourceApi<any>({
        url: '/areaInfo/queryTree',
        method: 'post',
        data,
    })

export const manageApplySubmit = (data: any) =>
    crowdKitApi<any>({
        url: '/patient-manage-apply/submit',
        method: 'post',
        data,
    })

export const taskManagerChatSend = (data: any) =>
    taskCenterApi<any>({
        url: '/taskManager/chat/send',
        method: 'post',
        data,
    })
