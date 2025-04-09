import { request } from '@src/utils/request'

export const feedback = (data: { text: string, img_ids: string }) =>
    request({
        url: '/api/common/feedback/submit',
        method: 'post',
        data,
    })

export interface FeedbackItem {
    log_id: number
    imgs: string[]
    content: string
    apply_at: string
    answer_status: 0 | 1
    answer_at: string
    answer_text: string
}

export const getFeedbackList = (data: any) =>
    request<{ list: FeedbackItem[] }>({
        url: '/api/common/feedback/list',
        method: 'post',
        data,
    })
