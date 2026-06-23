import type { RouteRecordRaw } from 'vue-router'

export default [
    { path: '/home', name: 'Home', meta: { title: '首页', tabBar: true, keepAlive: true }, component: () => import('@src/views/Home') },
    { path: '/home/manageApplication', name: 'HomeManageApplication', meta: { title: '纳管申请', whiteList: true }, component: () => import('@src/views/Home/ManageApplication') },
    { path: '/home/specialServices/weightLossClinic', name: 'HomeSpecialServicesWeightLossClinic', meta: { title: '减重门诊' }, component: () => import('@src/views/Home/SpecialServices') },
    { path: '/taskDetail/questionnaire', name: 'TaskDetailQuestionnaire', meta: { title: '问卷打卡' }, component: () => import('@src/views/Home/Detail/Questionnaire') },
    { path: '/taskDetail/mission', name: 'TaskDetailMission', meta: { title: '宣教打卡' }, component: () => import('@src/views/Home/Detail/Mission') },
    { path: '/taskDetail/bloodPressure', name: 'TaskDetailBloodPressure', meta: { title: '血压打卡' }, component: () => import('@src/views/Home/Detail/BloodPressure') },
    { path: '/taskDetail/bloodGlucose', name: 'TaskDetailBloodGlucose', meta: { title: '血糖打卡' }, component: () => import('@src/views/Home/Detail/BloodGlucose') },
    { path: '/taskDetail/diet', name: 'TaskDetailDiet', meta: { title: '饮食打卡' }, component: () => import('@src/views/Home/Detail/Diet') },
    { path: '/taskDetail/diet/detail', name: 'TaskDetailDietDetail', meta: { title: '饮食打卡详情' }, component: () => import('@src/views/Home/Detail/DietDetail') },
    { path: '/taskDetail/diet/recommend', name: 'TaskDetailDietRecommend', meta: { title: '推荐食材' }, component: () => import('@src/views/Home/Detail/DietRecommend') },
    { path: '/taskDetail/exercise', name: 'TaskDetailExercise', meta: { title: '运动打卡' }, component: () => import('@src/views/Home/Detail/Exercise') },
    { path: '/taskDetail/imt', name: 'TaskDetailImt', meta: { title: 'IMT呼吸肌训练' }, component: () => import('@src/views/Home/Detail/Imt') },
    { path: '/taskDetail/waistline', name: 'TaskDetailWaistline', meta: { title: '腰围打卡' }, component: () => import('@src/views/Home/Detail/Waistline') },
    { path: '/taskDetail/weight', name: 'TaskDetailWeight', meta: { title: '体重体脂打卡' }, component: () => import('@src/views/Home/Detail/Weight') },
    { path: '/taskDetail/pulseOximetry', name: 'TaskDetailPulseOximetry', meta: { title: '脉搏血氧饱和度监测' }, component: () => import('@src/views/Home/Detail/PulseOximetry') },
    { path: '/taskDetail/plan', name: 'TaskDetailPlan', meta: { title: '复查计划' }, component: () => import('@src/views/Home/Detail/Plan') },
    { path: '/healthProfile', name: 'HealthProfile', meta: { title: '健康画像' }, component: () => import('@src/views/HealthProfile') },
    { path: '/questionnaire', name: 'Questionnaire', meta: { title: '问卷' }, component: () => import('@src/views/Home/Detail/Questionnaire/utils') },
    { path: '/community', name: 'Community', meta: { title: '社区' }, component: () => import('@src/views/Community') },
    { path: '/community/detail', name: 'CommunityDetail', meta: { title: '社区-详情' }, component: () => import('@src/views/Community/Detail/Article') },
] as RouteRecordRaw[]
