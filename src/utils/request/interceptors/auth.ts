import type { InternalAxiosRequestConfig } from 'axios'
import { useStoreApp } from '@src/store/modules/app'
import { useStoreUser } from '@src/store/modules/user'

const mergeRequestPayload = (payload: unknown, extra: Record<string, string>) => {
    if (payload instanceof FormData) {
        Object.entries(extra).forEach(([key, value]) => {
            payload.set(key, value)
        })
        return payload
    }

    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
        return {
            ...payload,
            ...extra,
        }
    }

    return {
        ...extra,
    }
}

export const interceptorsAuth = {
    request: {
        onFulfilled: (config: InternalAxiosRequestConfig) => {
            const { diseaseParams } = useStoreApp()
            const { token } = useStoreUser()
            if (token) {
                config.headers.Authorization = token
            }

            const method = config.method?.toLowerCase()
            if (method === 'get' || method === 'delete') {
                config.params = mergeRequestPayload(config.params, diseaseParams)
            } else {
                config.data = mergeRequestPayload(config.data, diseaseParams)
            }

            return config
        },
    },
}
