import process from 'node:process'
import { fileURLToPath, URL } from 'node:url'
import { loadEnv } from 'vite'

export const envDir = fileURLToPath(new URL('env', import.meta.url))
const viteEnv = loadEnv(process.env.NODE_ENV, envDir)

export default {
    plugins: {
        ...(process.env.npm_lifecycle_script !== 'vant-cli dev' ? {
            'postcss-px-to-viewport': {
                viewportWidth: Number(viteEnv.VITE_VIEWPORT_WIDTH),
                // https://github.com/evrone/postcss-px-to-viewport
                // unitToConvert: 'px',
                // unitPrecision: 5,
                // propList: ['*'],
                // viewportUnit: 'vw',
                // fontViewportUnit: 'vw',
                // selectorBlackList: [],
                // minPixelValue: 1,
                // mediaQuery: false,
                // replace: true,
                // exclude: undefined,
                // include: undefined,
                // landscape: false,
                // landscapeUnit: 'vw',
                // landscapeWidth: 568
            },
        } : {}),
        'postcss-import': {},
        'autoprefixer': {},
        ...(process.env.NODE_ENV !== 'development' ? { cssnano: {} } : {}),
    },
}
