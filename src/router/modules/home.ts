import type { RouteRecordRaw } from 'vue-router'

export default [
    { path: '/home', name: 'Home', meta: { title: '首页', tabBar: true }, component: () => import('@src/views/Home/index.vue') },
] as RouteRecordRaw[]
