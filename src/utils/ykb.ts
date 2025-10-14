import type { JstokenData } from '@src/api/modules/auth'
import { getJstoken } from '@src/api/modules/auth'
import { closeToast, showFailToast, showLoadingToast } from '@src/utils/toast'
import { YKBCall } from 'gupo-sdk-ykb'

let jsapiTokenData: Partial<JstokenData> = {}

export const getJsapiToken = async () => {
    if (jsapiTokenData.jsapiToken && Number(jsapiTokenData.expireIn) > Date.now())
        return jsapiTokenData.jsapiToken
    showLoadingToast()
    const { data } = await getJstoken()
    closeToast()
    jsapiTokenData = data
    return data.jsapiToken
}

export const getAuthCode = async () => {
    const jsapiToken = await getJsapiToken()
    const result = (await YKBCall('getYkbAuthCode', { appId: import.meta.env.VITE_APP_YKB_APPID, forceScopes: ['ykb_user_info'], jsapiToken })) as any
    if (Number(result.code) === 0) {
        return result.data.authCode
    } else {
        showFailToast('获取用户授权失败')
        throw result
    }
}
