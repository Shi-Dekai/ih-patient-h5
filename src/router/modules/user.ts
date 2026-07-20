import type { RouteRecordRaw } from 'vue-router'

export default [
    { path: '/user', name: 'User', meta: { title: '我的', tabBar: true }, component: () => import('@src/views/User') },
    { path: '/user/healthArchive', name: 'UserHealthArchive', meta: { title: '健康档案' }, component: () => import('@src/views/User/HealthArchive') },
    { path: '/user/setting', name: 'UserSetting', meta: { title: '设置' }, component: () => import('@src/views/User/Setting') },
    { path: '/user/privacyAgreement', name: 'UserPrivacyAgreement', meta: { title: '用户隐私协议' }, component: () => import('@src/views/User/PrivacyAgreement') },
    { path: '/user/feedback', name: 'UserFeedback', meta: { title: '留言反馈' }, component: () => import('@src/views/User/Feedback') },
    { path: '/user/personalizedAssessment', name: 'UserPersonalizedAssessment', meta: { title: '个性化评估' }, component: () => import('@src/views/User/PersonalizedAssessment') },
    { path: '/user/personalizedAssessment/report', name: 'UserPersonalizedAssessmentReport', meta: { title: '评估报告' }, component: () => import('@src/views/User/PersonalizedAssessment/Report') },
    { path: '/user/manageProject', name: 'UserManageProject', meta: { title: '管理方案' }, component: () => import('@src/views/User/ManageProject') },
    { path: '/user/manageProject/weekReview/detail', name: 'UserManageProjectWeekReviewDetail', meta: { title: '周点评详情' }, component: () => import('@src/views/User/ManageProject/components/WeekReview/WeekReviewDetail') },
    { path: '/user/indicatorDetail', name: 'IndicatorDetail', meta: { title: '指标趋势' }, component: () => import('@src/views/User/IndicatorTrends/index.vue') },
    { path: '/user/inspection', name: 'Inspection', meta: { title: '检验检查' }, component: () => import('@src/views/User/Inspection') },
    { path: '/user/inspection/detail', name: 'InspectionDetail', meta: { title: '检验检查详情' }, component: () => import('@src/views/User/Inspection/Detail') },
    { path: '/user/drugPrescription', name: 'DrugPrescription', meta: { title: '药物处方' }, component: () => import('@src/views/User/DrugPrescription') },
    { path: '/user/medicalRecords', name: 'MedicalRecords', meta: { title: '诊疗记录' }, component: () => import('@src/views/User/MedicalRecords') },
    { path: '/user/transferRecord', name: 'TransferRecord', meta: { title: '转诊记录' }, component: () => import('@src/views/User/TransferRecord') },
    { path: '/user/transferRecord/detail', name: 'TransferRecordDetail', meta: { title: '转诊详情' }, component: () => import('@src/views/User/TransferRecord/Detail') },
    { path: '/user/acuteExacerbation', name: 'AcuteExacerbation', meta: { title: '急性加重史' }, component: () => import('@src/views/User/AcuteExacerbation') },
    { path: '/user/acuteExacerbation/detail', name: 'AcuteExacerbationDetail', meta: { title: '急性加重史详情' }, component: () => import('@src/views/User/AcuteExacerbation/Detail') },
    { path: '/user/diseaseRiskAssessment', name: 'DiseaseRiskAssessment', meta: { title: '疾病风险评估' }, component: () => import('@src/views/User/DiseaseRiskAssessment') },
] as RouteRecordRaw[]
