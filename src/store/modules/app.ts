import { useLocalStorage } from '@src/utils/storage.ts'
import { defineStore } from 'pinia'
import { watchEffect } from 'vue'

export const useStoreApp = defineStore('app', () => {
    const elderMode = useLocalStorage('elderMode', false)
    const diseaseParams = {
        disease_code: 'LUNG',
        scene_code: 'LUNGCANCER',
    } as const

    const elderModeSet = async (value: boolean) => {
        elderMode.value = value
    }

    watchEffect(() => {
        document.documentElement.dataset.theme = elderMode.value ? 'elder' : ''
    })

    return {
        elderMode,
        diseaseParams,
        elderModeSet,
    }
})
