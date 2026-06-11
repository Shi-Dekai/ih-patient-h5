import type { User } from '@src/store/types/user.ts'
import type { AxiosRequestConfig } from 'axios'
import { request } from '@src/utils/request'
import { getPrimitiveType } from 'gupo-utils'

export interface LoginResult { token: string }

export const getUser = () =>
    request<User>({
        url: '/api/member/get-member-info',
        method: 'post',
    })

export const loginByPassword = (data: { phone: string, password: string }) =>
    request<LoginResult>({
        url: '/api/login/pwd-login',
        method: 'post',
        data,
    })

export const loginByIdentify = (data: { cdk: string, code: string }) =>
    request<LoginResult>({
        url: '/api/login/password-login',
        method: 'post',
        data,
    })

export const loginByWechatCode = (data: { code: string }) =>
    request<LoginResult & { openid: string }>({
        url: '/api/wechat/login',
        method: 'post',
        data,
    })

export const loginByWechatOpenid = (data: { openid: string, phone: string, name: string, account_id: string, sms_code: string }) =>
    request<User>({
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
        ...options,
    })

export const uploadFile = (data: FormData) =>
    request<{ file_path: string, visit_url: string, upload_id: number }>({
        url: '/api/common/upload-file-binary',
        method: 'post',
        data,
    })

const extraFormData = (formData: FormData, data: Record<PropertyKey, any>) => {
    Object.keys(data).map(key => formData.append(key, data[key]))
    return formData
}

export const taskApi = <T>(url: string, { url: request_url, data, ...config }: AxiosRequestConfig) =>
    request<T>({
        // url,
        url: `${url}${window.location.search.includes('debug') ? `?${request_url}` : ''}`,
        method: 'post',
        multiple: true,
        data: getPrimitiveType(data) === 'formdata' ? extraFormData(data, { request_url, ...config }) : {
            request_url,
            ...config,
            ...data,
        },
    })

export const taskComponentApi = <T>(config: AxiosRequestConfig) =>
    taskApi<T>(
        '/api/sundry/chunan/relay-task',
        config,
    )

export const taskCenterApi = <T>(config: AxiosRequestConfig) =>
    taskApi<T>(
        '/api/sundry/chunan/relay-center',
        config,
    )

export const residentApi = <T>(config: AxiosRequestConfig) =>
    taskApi<T>(
        '/api/sundry/chunan/relay-idc',
        config,
    )

export const contentApi = <T>(config: AxiosRequestConfig) =>
    taskApi<T>(
        '/api/sundry/chunan/relay-content',
        config,
    )

export const crowdKitApi = <T>(config: AxiosRequestConfig) =>
    taskApi<T>(
        '/api/sundry/chunan/relay-crowdkit',
        config,
    )

export const medicalApi = <T>(config: AxiosRequestConfig) =>
    taskApi<T>(
        '/api/sundry/chunan/relay-bcmc',
        config,
    )

export const resourceApi = <T>(config: AxiosRequestConfig) =>
    taskApi<T>(
        '/api/sundry/chunan/relay-rc',
        config,
    )
