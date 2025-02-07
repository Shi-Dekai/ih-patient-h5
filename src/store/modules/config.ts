import type { ConfigCard } from '@/store/types/config'
import { useLocalStorage } from '@/utils/storage'
import { getConfigs } from '@src/api/modules/config'
import { defineStore } from 'pinia'

export const useStoreConfig = defineStore('config', () => {
    const configs = useLocalStorage<ConfigCard[]>('configs', [])
    const configsGet = async () => {
        const { data } = await getConfigs()
        configs.value = data
    }
    return {
        configs,
        configsGet,
    }
})
