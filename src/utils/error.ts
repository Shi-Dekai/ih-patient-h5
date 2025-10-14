import type { DialogOptions, ToastOptions } from 'vant'
import { showDialog, showToast } from 'vant'

export class ErrorCustom extends Error {
    constructor(...params: any) {
        super(...params)

        // Maintains proper stack trace for where our error was thrown (only available on V8)
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, ErrorCustom)
        }
        this.name = 'ErrorCustom'
        // Custom debugging information
        // @ts-expect-error custom property
        this.date = new Date()
    }
}

export class ErrorDialog extends Error {
    constructor(params: string | (DialogOptions & { confirm?: () => void, cancel?: () => void })) {
        const options = typeof params === 'string' ? { title: '提示', message: params } : { message: '未知错误', ...params }
        super(options.message.toString())

        // Maintains proper stack trace for where our error was thrown (only available on V8)
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, ErrorDialog)
        }
        this.name = 'ErrorDialog'
        // Custom debugging information
        // @ts-expect-error custom property
        this.date = new Date()
        showDialog(options)
            .then(() => {
                options?.confirm?.()
            })
            .catch(() => {
                options?.cancel?.()
            })
    }
}

export class ErrorToast extends Error {
    constructor(params: string | ToastOptions) {
        const options = typeof params === 'string' ? { message: params } : { message: '未知错误', ...params }
        super(options.message.toString())

        // Maintains proper stack trace for where our error was thrown (only available on V8)
        this.name = 'ErrorToast'
        // Custom debugging information
        // @ts-expect-error custom property
        this.date = new Date()
        if (Error.captureStackTrace) {
            Error.captureStackTrace(this, ErrorToast)
        }
        showToast(options)
    }
}
