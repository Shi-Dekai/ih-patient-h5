import type { RouteRecordRaw } from 'vue-router'
import { createRouter, createWebHashHistory } from 'vue-router'

const modules = import.meta.glob('./modules/*', { eager: true, import: 'default' })

export const routes: RouteRecordRaw[] = [
    { path: '/', redirect: '/home' },
    // @ts-expect-error route modules
    ...Object.values(modules).reduce((a, b) => a.concat(b), []),
    {
        path: '/:catchAll(.*)',
        redirect: { name: 'Error', query: { type: '404' } },
    },
]

export const router = createRouter({
    history: createWebHashHistory(),
    routes,
    scrollBehavior(to, from, savedPosition) {
        if (savedPosition && to.meta.keepAlive) {
            return savedPosition
        }
        return { left: 0, top: 0 }
    },
})
