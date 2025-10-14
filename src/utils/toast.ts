import type { ToastOptions } from 'vant'
import {

    closeToast as UICloseToast,
    showFailToast as UIShowFailToast,
    showLoadingToast as UIShowLoadingToast,
    showSuccessToast as UIShowSuccessToast,
    showToast as UIShowToast,
} from 'vant'

const formatOptions = (options?: ToastOptions | string, msg?: string, extra?: ToastOptions) => {
    return {
        message: (typeof options === 'string' ? options : options?.message) || msg,
        ...(typeof options === 'string' ? { ...extra } : { ...extra, ...options }),
    }
}

export const showLoadingToast = (options?: ToastOptions | string) =>
    UIShowLoadingToast(formatOptions(options, '加载中...', { duration: 0, forbidClick: true }))

export const showOverlayLoadingToast = (options?: ToastOptions) =>
    UIShowLoadingToast(formatOptions(options, '加载中...', { duration: 0, forbidClick: true, overlay: true }))

export const closeToast = (all?: boolean) => UICloseToast(all)

export const showSuccessToast = (options?: ToastOptions | string) => UIShowSuccessToast(formatOptions(options, '操作成功'))

export const showFailToast = (options?: ToastOptions | string) => UIShowFailToast(formatOptions(options, '出错了'))

export const showToast = (options?: ToastOptions | string) => UIShowToast(formatOptions(options, '出错了'))
