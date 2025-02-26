import type { RouteRecordRaw } from 'vue-router'

export default [
    {
        path: '/medicalHistory',
        name: 'MedicalHistory',
        component: () => import('@src/views/MedicalHistory'),
        meta: { keepAlive: true, title: '报告查询' },
    },
    {
        path: '/medicalHistory/outpatient',
        name: 'MedicalHistoryOutpatient',
        component: () => import('@src/views/MedicalHistory/Detail/Outpatient'),
        meta: { title: '报告查询-门诊记录' },
    },
    {
        path: '/medicalHistory/inpatient',
        name: 'MedicalHistoryInpatient',
        component: () => import('@src/views/MedicalHistory/Detail/Inpatient'),
        meta: { title: '报告查询-历史住院' },
    },
    {
        path: '/medicalHistory/examine',
        name: 'MedicalHistoryExamine',
        component: () => import('@src/views/MedicalHistory/Detail/Examine'),
        meta: { title: '报告查询-检验报告' },
    },
    {
        path: '/medicalHistory/physical',
        name: 'MedicalHistoryPhysical',
        component: () => import('@src/views/MedicalHistory/Detail/Physical'),
        meta: { title: '报告查询-体检报告' },
    },
    {
        path: '/medicalHistory/check',
        name: 'MedicalHistoryCheck',
        component: () => import('@src/views/MedicalHistory/Detail/Check'),
        meta: { title: '报告查询-医学影像' },
    },
    {
        path: '/medicalHistory/check/images',
        name: 'MedicalHistoryCheckImages',
        component: () => import('@src/views/MedicalHistory/Detail/CheckImagesViewer'),
        meta: { keepAlive: true, title: '报告查询-医学影像-浏览' },
    },
] as RouteRecordRaw[]
