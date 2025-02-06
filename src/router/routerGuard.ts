import { router } from '@src/router'
import { initCrypto } from 'gupo-gm-crypto'
import { isNavigationFailure } from 'vue-router'
// import { useStoreUser } from '@src/store/modules/user';

router.beforeEach(async (to) => {
    if (!to.meta.whiteList) {
        await initCrypto({ baseURLs: [import.meta.env.VITE_APP_API_URL], debug: import.meta.env.VITE_APP_GM_DEBUG as any, log: false }) // 支持传入数组适配多个后端接口的情况： { baseURLs: [APP_API_URL, /*...*/] }
        // 应用需要接入应用中心打开
        // useStoreUser().setAuth(to.query);
    }
})
router.afterEach((to, from, failure) => {
    if (isNavigationFailure(failure)) {
        console.error('路由错误啦', failure)
    }
})
