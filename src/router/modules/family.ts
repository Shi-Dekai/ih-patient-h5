import type { RouteRecordRaw } from 'vue-router'

export default [
    { path: '/family', name: 'Family', meta: { title: '我的家人' }, component: () => import('@src/views/Family') },
    { path: '/family/add', name: 'FamilyAdd', meta: { title: '我的家人-添加' }, component: () => import('@src/views/Family/Add') },
] as RouteRecordRaw[]
