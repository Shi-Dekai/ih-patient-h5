import { request } from '@src/utils/request'

const baseURL = import.meta.env.VITE_APP_API_URL_STANDARD

export const getHospitalList = () =>
    request({
        baseURL,
        url: '/api/member/visit-hospital',
        method: 'get',
    })

export const getMedicalHistoryData = data =>
    request({
        baseURL,
        url: '/api/third/medical-record',
        method: 'post',
        data,
        multiple: true,
    })

export const getHospitalListShortcut = data =>
    request({
        url: '/getHospitalList',
        method: 'post',
        data,
        multiple: true,
    })

export const getIllnessListShortcut = data =>
    request({
        url: '/getExmineList',
        method: 'post',
        data,
        multiple: true,
    })

export const getLatestIllness = data =>
    request({
        url: '/api/health/inquiries',
        method: 'post',
        data,
    })

export const getIllnessInfo = data =>
    request({
        url: '/api/admin/hulianwang/getillnessinfo',
        method: 'post',
        data,
        multiple: true,
    })

export const getPhysicalPDFURL = data =>
    request({
        url: '/api/third/downloadReportFile',
        method: 'post',
        data,
    })

export const getMedicalHistoryDataPhysical = data =>
    request({
        url: '/api/third/physical-list',
        method: 'post',
        data,
        multiple: true,
    })

export const getIllnessInfoPhysical = data =>
    request({
        url: '/api/third/physical-info',
        method: 'post',
        data,
    })
