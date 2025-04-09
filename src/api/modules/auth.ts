import type { User } from '@src/store/types/user.ts'
import { request } from '@src/utils/request'

const baseURL = import.meta.env.VITE_APP_API_URL_STANDARD

export interface LoginResult { token: string }

export const getUser = () =>
    request<User>({
        baseURL,
        url: '/api/member/get-member-info',
        method: 'post',
    })

export const loginByPassword = (data: { phone: string, password: string }) =>
    request<LoginResult>({
        baseURL,
        url: '/api/login/pwd-login',
        method: 'post',
        data,
    })

export const loginByIdentify = (data: { cdk: string, code: string }) =>
    request<LoginResult>({
        baseURL,
        url: '/api/login/password-login',
        method: 'post',
        data,
    })

export const loginByWechatCode = (data: { code: string }) =>
    request<LoginResult & { openid: string }>({
        baseURL,
        url: '/api/wechat/login',
        method: 'post',
        data,
    })

export const loginByWechatOpenid = (data: { openid: string, phone: string, name: string, account_id: string, sms_code: string }) =>
    request<User>({
        baseURL,
        url: '/api/wechat/login',
        method: 'post',
        data,
    })

export interface JstokenData {
    jsapiToken: string
    refreshToken: string
    expireIn: string
}

export const getJstoken = () =>
    request<JstokenData>({
        url: '/api/login/ykb/get-jstoken',
        method: 'post',
    })

export const loginByYkb = (data: { authCode: string }) =>
    request<LoginResult>({
        url: '/api/login/ykb/login',
        method: 'post',
        data,
    })

export const commonRequest = (options: any) =>
    request<any>({
        baseURL,
        ...options,
    })

export const uploadFile = (data: FormData) =>
    request<{ file_path: string, visit_url: string, upload_id: number }>({
        url: '/api/common/upload-file-binary',
        method: 'post',
        data,
    })
