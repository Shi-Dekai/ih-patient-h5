import type { RouteRecordRaw } from 'vue-router'

export default [
    { path: '/user', name: 'User', meta: { title: '我的', tabBar: true }, component: () => import('@src/views/User/index.vue') },
] as RouteRecordRaw[]
