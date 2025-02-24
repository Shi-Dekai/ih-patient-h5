import type { RouteRecordRaw } from 'vue-router'

export default [
    {
        path: '/healthRemind',
        name: 'HealthRemind',
        component: () => import('@src/views/HealthRemind'),
        meta: { title: '健康提醒' },
    },
] as RouteRecordRaw[]
