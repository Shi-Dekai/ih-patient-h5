import type { RouteRecordRaw } from 'vue-router'

export default [
    {
        path: '/healthRemind',
        name: 'HealthRemind',
        component: () => import('@/views/HealthRemind'),
        meta: { title: '健康提醒' },
    },
] as RouteRecordRaw[]
