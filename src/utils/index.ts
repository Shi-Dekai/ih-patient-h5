import { useStoreUser } from '@src/store/modules/user.ts'
import { ErrorToast } from '@src/utils/error.ts'
import { showImagePreview as UIShowImagePreview } from 'vant'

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

export const getIDCardAge = (identityCard: string) => {
    const len = (`${identityCard}`).length
    let strBirthday = ''
    if (len === 18) {
        // 处理18位的身份证号码从号码中得到生日和性别代码
        strBirthday = `${identityCard.substr(6, 4)}/${identityCard.substr(10, 2)}/${identityCard.substr(12, 2)}`
    }
    if (len === 15) {
        const birthdayValue = identityCard.charAt(6) + identityCard.charAt(7)
        if (Number.parseInt(birthdayValue) < 10) {
            strBirthday = `20${identityCard.substr(6, 2)}/${identityCard.substr(8, 2)}/${identityCard.substr(10, 2)}`
        } else {
            strBirthday = `19${identityCard.substr(6, 2)}/${identityCard.substr(8, 2)}/${identityCard.substr(10, 2)}`
        }
    }
    // 时间字符串里，必须是“/”
    const birthDate = new Date(strBirthday)
    const nowDateTime = new Date()
    let age = nowDateTime.getFullYear() - birthDate.getFullYear()
    // 再考虑月、天的因素;.getMonth()获取的是从0开始的，这里进行比较，不需要加1
    if (nowDateTime.getMonth() < birthDate.getMonth() || (nowDateTime.getMonth() === birthDate.getMonth() && nowDateTime.getDate() < birthDate.getDate())) {
        age--
    }
    return age || 0
}

export const showImagePreview = UIShowImagePreview

export const getPartsParams = (extra: Record<any, any>) => {
    const storeUser = useStoreUser()
    const params = {
        token: storeUser.token,
        system_code: 'std_patient_api_jm',
        desensitize: 1,
        card_no: storeUser.user.account_id,
        themeColor: '4E4EFE',
        ...extra,
    }
    return (Object.keys(params) as Array<keyof typeof params>)
        .map(key => `${key}=${params[key]}`)
        .join('&')
}
