import type { User } from '@src/store/types/user.ts'
import type { TaskInfo } from '@src/views/Home/server.ts'
import { getUser, loginByIdentify, loginByPassword, loginByWechatCode, loginByWechatOpenid, loginByYkb } from '@src/api/modules/auth.ts'
import { useStoreConfig } from '@src/store/modules/config.ts'
import { GENDER } from '@src/utils/dict.ts'
import { clearPending } from '@src/utils/request'
import { useLocalStorage } from '@src/utils/storage'
import { getAuthCode } from '@src/utils/ykb.ts'
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useStoreUser = defineStore('user', () => {
    const user = useLocalStorage<Partial<User>>('user', {})
    const manageInfo = useLocalStorage<Partial<TaskInfo>>('manageInfo', {})
    const token = useLocalStorage<string>('token', '')

    const userGet = async () => {
        const { data } = await getUser()
        if (Number(data.is_auth) === 1) {
            user.value = {
                ...data,
                display_gender: GENDER.label[data.gender],
                phone: atob(data.phone),
                account_id: atob(data.account_id),
                name: decodeURIComponent(atob(data.name)),
                real_name: decodeURIComponent(atob(data.real_name)),
            }
        }
        return data
    }
    const userFamilySelector = ref<Record<any, any>>({})
    const tokenGetApiMap = {
        password: loginByPassword,
        cdkCode: loginByIdentify,
        wechatCode: loginByWechatCode,
        wechatOpenid: loginByWechatOpenid,
        ykb: async () => loginByYkb({ authCode: await getAuthCode() }),
    }
    const tokenGet = async <T extends keyof typeof tokenGetApiMap>(by: T, formData: Parameters<(typeof tokenGetApiMap)[T]>[0]): Promise<Awaited<ReturnType<(typeof tokenGetApiMap)[T]>>['data']> => {
        const storeConfig = useStoreConfig()
        const { data } = await tokenGetApiMap[by](formData as any)
        // @ts-expect-error optional chain
        token.value = data.member_id || data.token
        if (token.value) {
            await Promise.all([userGet(), storeConfig.configsGet()])
        }
        return data
    }
    const userClear = () => {
        user.value = {}
        token.value = ''
    }
    const logout = () => {
        clearPending()
        userClear()
    }
    return {
        user,
        token,
        userFamilySelector,
        userGet,
        tokenGet,
        tokenSet: (value: string) => token.value = value,
        userClear,
        logout,
        manageInfo,
        manageInfoSet: (value: TaskInfo) => manageInfo.value = value,
        manageInfoClear: () => manageInfo.value = {},
    }
})
