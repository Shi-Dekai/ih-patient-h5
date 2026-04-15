import type { ConfigEnv, UserConfig } from 'vite'
import process from 'node:process'
import { loadEnv } from 'vite'
import { envDir, isEnvTrue, srcDir, uiDirDev } from './config/utils'
import { createVitePlugins } from './config/vite/plugins'

// https://vitejs.dev/config/
export default (configEnv: ConfigEnv): UserConfig => {
    const viteEnv = loadEnv(configEnv.mode, envDir) as ImportMetaEnv
    const { VITE_PORT, VITE_PUBLIC_PATH, VITE_DROP_CONSOLE, VITE_DROP_DEBUG } = viteEnv
    return {
        base: VITE_PUBLIC_PATH,
        envDir,
        root: process.cwd(),
        plugins: createVitePlugins(configEnv, viteEnv),
        resolve: {
            alias: {
                '@src': srcDir,
                '@gupo-mobile/ui/lib': uiDirDev,
                '@gupo-mobile/ui': uiDirDev,
            },
        },
        esbuild: {
            drop: [isEnvTrue(VITE_DROP_DEBUG) && 'debugger'].filter(Boolean) as ('console' | 'debugger')[],
            pure: [isEnvTrue(VITE_DROP_CONSOLE) && 'console.log'].filter(Boolean) as string[],
            exclude: ['node_modules/gupo-icons-vue3/*'],
        },
        build: {
            target: 'es2015',
            cssTarget: 'chrome61',
            modulePreload: {
                polyfill: true,
            },
            // 关掉 brotliSize 可略微减少打包时间
            // brotliSize: false,
            chunkSizeWarningLimit: 4000,
            rollupOptions: {
                // 确保外部化处理那些你不想打包进库的依赖 https://rollupjs.org/guide/en/#big-list-of-options
                external: [],
                // 静态资源分类打包
                output: {
                    manualChunks: {
                        // 'monaco-editor': ['monaco-editor'],
                        vant: ['vant'],
                        dayjs: ['dayjs'],
                        eruda: ['eruda'],
                        vconsole: ['vconsole'],
                        echarts: ['echarts'],
                        vueuse: ['@vueuse/core'],
                        vue_vendors: ['vue', 'vue-router', 'pinia'],
                        gupo_vendors: ['gupo-utils', 'gupo-gm-crypto', 'gupo-vue3-persistedstate'],
                        gupo_icons: ['gupo-icons-vue3'],
                    },
                    chunkFileNames: 'js/[name]-[hash].js',
                    entryFileNames: 'js/[name]-[hash].js',
                    assetFileNames: '[ext]/[name]-[hash].[ext]',
                },
            },
        },
        css: {
            preprocessorOptions: {
                scss: {
                    api: 'modern-compiler', // or "modern"
                    additionalData: `@import '@src/styles/theme/index.scss';`,
                },
            },
        },
        server: {
            port: Number.parseInt(VITE_PORT),
            host: true,
            // 本地跨域代理 https://cn.vitejs.dev/config/server-options.html#server-proxy
            proxy: {
                '/std-patient-api': {
                    // target: 'http://192.168.6.116:39994/std-patient-api', // 淳安
                    // target: 'http://192.168.6.116:32562/std-patient-api', // 长兴
                    target: 'https://uat-api.group-ds.com/std-patient-api-cx', // 测试
                    changeOrigin: true,
                    rewrite: path => path.replace(/^\/std-patient-api/, ''),
                },
            },
        },
    }
}
