import { useLocalStorage } from '@src/utils/storage.ts'
import { defineStore } from 'pinia'
import { watchEffect } from 'vue'

export const useStoreApp = defineStore('app', () => {
    const elderMode = useLocalStorage('elderMode', false)
    const diseaseParams = useLocalStorage('disease', {
        disease_code: 'LUNG',
        scene_code: 'LUNGCANCER',
    })

    const elderModeSet = async (value: boolean) => {
        elderMode.value = value
    }

    watchEffect(() => {
        document.documentElement.dataset.theme = elderMode.value ? 'elder' : ''
    })

    return {
        elderMode,
        diseaseParams,
        setDiseaseParams: data => diseaseParams.value = data,
        elderModeSet,
    }
})
