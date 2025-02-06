import { useLocalStorage } from '@src/utils/storage'
import { defineStore } from 'pinia'

export const useStoreUser = defineStore('user', () => {
    const auth = useLocalStorage('auth', {
        token: '',
        org_id: '',
        system_code: '',
    })
    const setAuth = (query: any) => {
        const { token, system_code, org_id } = query
        if (token && token !== auth.value.token)
            auth.value.token = token
        if (org_id && org_id !== auth.value.org_id)
            auth.value.org_id = org_id
        if (system_code && system_code !== auth.value.system_code)
            auth.value.system_code = system_code
    }

    const clearAuth = () => {
        auth.value = {
            token: '',
            org_id: '',
            system_code: '',
        }
    }

    return {
        auth,
        setAuth,
        clearAuth,
    }
})
