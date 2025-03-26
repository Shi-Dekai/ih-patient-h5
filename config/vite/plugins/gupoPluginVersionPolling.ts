import refreshPlugin from 'vite-plugin-version-polling/refreshPlugin'
import { isEnvTrue } from '../../utils'

export const gupoPluginVersionPolling = ({ VITE_VERSION_POLLING, VITE_VERSION_POLLING_VERBOSE }: ImportMetaEnv) =>
    refreshPlugin({
        disable: !isEnvTrue(VITE_VERSION_POLLING), // 是否禁用版本更新监测；默认false
        everyAsk: isEnvTrue(VITE_VERSION_POLLING_VERBOSE), // 忽略本次更新后，是否每次路由跳转继续弹窗询问；默认false
    })
