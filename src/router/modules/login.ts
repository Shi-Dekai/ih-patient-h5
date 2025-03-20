import type { RouteRecordRaw } from 'vue-router'

export default [
    { path: '/login/dev', name: 'LoginDev', meta: { title: '登录-密码', whiteList: true }, component: () => import('@src/views/Login/Dev') },
    { path: '/login/third', name: 'LoginThird', meta: { title: '登录-三方', whiteList: true }, component: () => import('@src/views/Login/Dev') },
    { path: '/login/identify', name: 'LoginIdentify', meta: { title: '登录-身份', whiteList: true }, component: () => import('@src/views/Login/Identify') },
    { path: '/login/userInfo', name: 'LoginUserInfo', meta: { title: '登录-信息', whiteList: true }, component: () => import('@src/views/Login/UserInfo') },
] as RouteRecordRaw[]
