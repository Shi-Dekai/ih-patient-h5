import type { InternalAxiosRequestConfig } from 'axios'
import { useStoreUser } from '@src/store/modules/user'

export const interceptorsAuth = {
    request: {
        onFulfilled: (config: InternalAxiosRequestConfig) => {
            const { token } = useStoreUser()
            if (token) {
                config.headers.Authorization = token
            }
            return config
        },
    },
}
