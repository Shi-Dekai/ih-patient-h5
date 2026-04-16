import { router } from '@src/router'
import { useStoreApp } from '@src/store/modules/app.ts'
import { useStoreUser } from '@src/store/modules/user'
import { loginWechat } from '@src/utils/wechat'
import { initCrypto } from 'gupo-gm-crypto'
import { getBrowsers, getURLParams } from 'gupo-utils'
import { isNavigationFailure } from 'vue-router'

router.beforeEach(async (to) => {
    await initCrypto({ baseURLs: [import.meta.env.VITE_APP_API_URL], debug: import.meta.env.VITE_APP_GM_DEBUG as any, log: false }) // 支持传入数组适配多个后端接口的情况： { baseURLs: [APP_API_URL, /*...*/] }
    if (!to.meta.whiteList) {
        const storeUser = useStoreUser()
        const storeApp = useStoreApp()
        const { disease_code, scene_code } = to.query
        if (disease_code && scene_code) {
            storeApp.setDiseaseParams({ disease_code, scene_code })
        }
        if (storeUser.token) {
            if (Object.keys(storeUser.user).length === 0) {
                await storeUser.userGet()
            }
        } else {
            if (to.query.cdk) {
                return { name: 'LoginIdentify', query: { ...to.query, redirect: to.path }, replace: true }
            } else if (getURLParams('devmode')) {
                return { name: 'LoginDev', query: { redirect: to.fullPath }, replace: true }
            } else if (getBrowsers().wechat && import.meta.env.VITE_APP_GM_DEBUG) {
                const paramsCode = getURLParams('code')
                if (paramsCode) {
                    const data = await storeUser.tokenGet('wechatCode', { code: paramsCode })
                    if (!data.token) {
                        return { name: 'UserAuth', query: { openid: data.openid } }
                    }
                } else {
                    loginWechat()
                    return false
                }
            } else {
                return { name: 'LoginIdentify' }
            }
        }
    }
})

router.afterEach((to, from, failure) => {
    if (isNavigationFailure(failure)) {
        console.error('路由错误啦', failure)
    }
})
