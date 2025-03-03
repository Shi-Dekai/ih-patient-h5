import { useLocalStorage } from '@src/utils/storage.ts'
import { defineStore } from 'pinia'

export const useStoreApp = defineStore('app', () => {
    const elderMode = useLocalStorage('elderMode', false)
    const elderModeSet = async (value: boolean) => {
        elderMode.value = value
    }
    return {
        elderMode,
        elderModeSet,
    }
})
