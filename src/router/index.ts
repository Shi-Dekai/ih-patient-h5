import { createRouter, createWebHashHistory, type RouteRecordRaw } from 'vue-router'

export const routes: RouteRecordRaw[] = [
    { path: '/', redirect: '/home' },
    { path: '/home', name: 'Home', meta: { title: '首页', tabBar: true }, component: () => import('@src/views/Home/index.vue') },
    { path: '/user', name: 'User', meta: { title: '我的', tabBar: true }, component: () => import('@src/views/User/index.vue') },
    { path: '/error', name: 'Error', meta: { title: '出错了' }, component: () => import('@src/views/Auth/Error.vue') },
    { path: '/auth', name: 'Auth', meta: { title: '加载中' }, component: () => import('@src/views/Auth/index.vue') },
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
