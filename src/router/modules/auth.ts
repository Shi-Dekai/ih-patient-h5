import type { RouteRecordRaw } from 'vue-router'

export default [
    { path: '/error', name: 'Error', meta: { title: '出错了', whiteList: true }, component: () => import('@src/views/Auth/Error.vue') },
    { path: '/auth', name: 'Auth', meta: { title: '加载中', whiteList: true }, component: () => import('@src/views/Auth/index.vue') },
] as RouteRecordRaw[]
