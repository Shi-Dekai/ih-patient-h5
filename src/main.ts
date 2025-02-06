import { router } from '@src/router'
import { store } from '@src/store'
import { createApp } from 'vue'
import App from './App.vue'
import '@src/router/routerGuard'
import '@gupo-mobile/ui/lib/index.css'
import '@src/styles/global.scss'
import 'virtual:uno.css'
// 调试工具
import '@src/plugins/debug'

export const app = createApp(App)

app.use(router).use(store).mount('#app')
