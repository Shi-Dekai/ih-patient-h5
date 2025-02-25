import type { ConfigCard } from '@src/store/types/config'
import { getConfigs } from '@src/api/modules/config'
import { useLocalStorage } from '@src/utils/storage'
import { defineStore } from 'pinia'

export const useStoreConfig = defineStore('config', () => {
    const configs = useLocalStorage<ConfigCard[]>('configs', [])
    const configsGet = async () => {
        // const { data } = await getConfigs()
        // configs.value = data
    }
    return {
        configs,
        configsGet,
    }
})
