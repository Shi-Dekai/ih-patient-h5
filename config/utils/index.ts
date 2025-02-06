import { fileURLToPath, URL } from 'node:url'

export const isEnvTrue = (v: string) => v === 'true'

export const isCustomElement = (tag: string) => ['micro-app', 'wx-open-launch-weapp'].includes(tag)

export const envDir = fileURLToPath(new URL('../../env', import.meta.url))

export const srcDir = fileURLToPath(new URL('../../src', import.meta.url))

export const uiDirDev = fileURLToPath(new URL('../../packages/standard-mobile/packages/ui/src/_legacy', import.meta.url))

export const uiDir = fileURLToPath(new URL('../../packages/standard-mobile/packages/ui/es', import.meta.url))

export const uiStyleDir = fileURLToPath(new URL('../../packages/standard-mobile/packages/ui/lib', import.meta.url))
