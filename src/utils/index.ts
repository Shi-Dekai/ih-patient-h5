// why use import.meta.glob? see: https://github.com/vitejs/vite/issues/19156#issuecomment-2575264491
export const getImageUrl = (path: string) => import.meta.glob('@src/assets/**/*', {
    query: '?url',
    eager: true,
    import: 'default',
})[`/src/assets/${path}`]

export const getEnv = (): string => import.meta.env.MODE

export const isDevMode = (): boolean => import.meta.env.DEV

export const isBuildMode = (): boolean => import.meta.env.PROD

export const isStageMode = (): boolean => getEnv().includes('staging')

export const isProdMode = (): boolean => import.meta.env.PROD && !isStageMode()

export const validateFormData = (formDataArr: any[]) => {
    for (let i = 0; i < formDataArr.length; i++) {
        if (formDataArr[i].value.trim && formDataArr[i].value?.trim() === '') {
            throw new ErrorToast(`请输入${formDataArr[i].name}`)
        }
    }
}
