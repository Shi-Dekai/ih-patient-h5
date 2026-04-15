import type { RouteRecordRaw } from 'vue-router'

export default [
    { path: '/home', name: 'Home', meta: { title: '首页', tabBar: true, keepAlive: true }, component: () => import('@src/views/Home') },
    { path: '/taskDetail/questionnaire', name: 'TaskDetailQuestionnaire', meta: { title: '问卷打卡' }, component: () => import('@src/views/Home/Detail/Questionnaire') },
    { path: '/taskDetail/mission', name: 'TaskDetailMission', meta: { title: '宣教打卡' }, component: () => import('@src/views/Home/Detail/Mission') },
    { path: '/taskDetail/bloodPressure', name: 'TaskDetailBloodPressure', meta: { title: '血压打卡' }, component: () => import('@src/views/Home/Detail/BloodPressure') },
    { path: '/taskDetail/bloodGlucose', name: 'TaskDetailBloodGlucose', meta: { title: '血糖打卡' }, component: () => import('@src/views/Home/Detail/BloodGlucose') },
    { path: '/taskDetail/waistline', name: 'TaskDetailWaistline', meta: { title: '腰围打卡' }, component: () => import('@src/views/Home/Detail/Waistline') },
    { path: '/taskDetail/weight', name: 'TaskDetailWeight', meta: { title: '体重体脂打卡' }, component: () => import('@src/views/Home/Detail/Weight') },
    { path: '/taskDetail/plan', name: 'TaskDetailPlan', meta: { title: '复查计划' }, component: () => import('@src/views/Home/Detail/Plan') },
    { path: '/healthProfile', name: 'HealthProfile', meta: { title: '健康画像' }, component: () => import('@src/views/HealthProfile') },
    { path: '/questionnaire', name: 'Questionnaire', meta: { title: '问卷' }, component: () => import('@src/views/Home/Detail/Questionnaire/utils') },
    { path: '/community', name: 'Community', meta: { title: '社区' }, component: () => import('@src/views/Community') },
    { path: '/community/detail', name: 'CommunityDetail', meta: { title: '社区-详情' }, component: () => import('@src/views/Community/Detail/Article') },
] as RouteRecordRaw[]
