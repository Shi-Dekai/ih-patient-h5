import type { ConfigEnv } from 'vite'
import process from 'node:process'
import { isEnvTrue } from '../../utils'
import { communityPluginCertificate } from './communityPluginCertificate'
import { communityPluginCompression2 } from './communityPluginCompression2'
import { communityPluginEnvTypes } from './communityPluginEnvTypes'
import { gupoPluginVersionPolling } from './gupoPluginVersionPolling'
import { officialPluginInspect } from './officialPluginInspect'
import { officialPluginLegacy } from './officialPluginLegacy'
import { officialPluginVue } from './officialPluginVue'
import { officialPluginVueJsx } from './officialPluginVueJsx'
import { rollupPluginVisualizer } from './rollupPluginVisualizer'
import { unoCSSPluginUnoCSS } from './unoCSSPluginUnoCSS'
import { unpluginPluginAutoImport } from './unpluginPluginAutoImport'

export const createVitePlugins = ({ command }: ConfigEnv, viteEnv: ImportMetaEnv) => {
    const isBuild = command === 'build'
    const { VITE_LEGACY, VITE_LISTEN_HTTPS, VITE_UNPLUGINS_IMPORTS, VITE_VERSION_POLLING } = viteEnv
    const lifecycle = process.env.npm_lifecycle_event
    // https://github.com/vitejs/awesome-vite#plugins
    // vite-plugin-pages // 自动根据目录生成路由
    const plugins = [officialPluginVue(), officialPluginVueJsx(), communityPluginEnvTypes(), unoCSSPluginUnoCSS(), officialPluginInspect()]

    if (VITE_UNPLUGINS_IMPORTS)
        plugins.push(unpluginPluginAutoImport(viteEnv))

    if (isEnvTrue(VITE_LISTEN_HTTPS))
        plugins.push(communityPluginCertificate())

    if (isEnvTrue(VITE_LEGACY))
        plugins.push(officialPluginLegacy())

    if (isEnvTrue(VITE_VERSION_POLLING))
        plugins.push(gupoPluginVersionPolling(viteEnv))

    if (lifecycle === 'report') {
        plugins.push(rollupPluginVisualizer())
    }

    if (isBuild) {
        plugins.push(...communityPluginCompression2(viteEnv))
    }
    return plugins
}
