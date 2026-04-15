import { request } from '@src/utils/request'

const baseURL = import.meta.env.VITE_APP_API_URL_STANDARD

export interface Article {
    hash_id: string
    title: string
    is_like: number
    is_comments: number
    updated_at: string
    collect_count: number
    like_count: number
    view_count: number
    cover_url: string
}

export const getArticles = (data: { classify_name?: string, page?: number, size?: number }) =>
    request<{ list: Article[] }>({
        baseURL,
        url: '/api/content/document-list',
        method: 'post',
        data,
        multiple: true,
    })

export interface ArticleDetail {
    hash_id: string
    title: string
    content: string
    cover_url: string
    status_code: string
    status_code_format: string
    updated_at: string
}

export const getArticleDetail = (data: { id: string }) =>
    request<ArticleDetail>({
        baseURL,
        url: '/api/content/detail',
        method: 'post',
        data,
        multiple: true,
    })

export const likeArticle = (data: { id: string, type: number }) =>
    request<ArticleDetail>({
        baseURL,
        url: '/api/content/like-comments',
        method: 'post',
        data,
        multiple: true,
    })

export const likeArticleCancel = (data: { id: string, type: number }) =>
    request<ArticleDetail>({
        baseURL,
        url: '/api/content/cancel-like-comments',
        method: 'post',
        data,
        multiple: true,
    })
