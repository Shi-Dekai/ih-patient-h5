import { isDevMode } from '@src/utils'
import { createStore } from 'gupo-vue3-persistedstate'

export const { useLocalStorage, useSessionStorage } = createStore(import.meta.env.VITE_APP_STORAGE_KEY, { crypto: !isDevMode() })
