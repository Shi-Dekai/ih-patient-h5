import type { RouteRecordRaw } from 'vue-router'

export default [
    { path: '/login/dev', name: 'LoginDev', meta: { title: '密码登录', whiteList: true }, component: () => import('@src/views/Login/Dev') },
    { path: '/login/identify', name: 'LoginIdentify', meta: { title: '身份登录', whiteList: true }, component: () => import('@src/views/Login/Identify') },
    { path: '/login/userInfo', name: 'LoginUserInfo', meta: { title: '信息登录', whiteList: true }, component: () => import('@src/views/Login/UserInfo') },
] as RouteRecordRaw[]
