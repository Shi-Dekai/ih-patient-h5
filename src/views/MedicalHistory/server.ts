import { request } from '@src/utils/request'

export const getHospitalList = data =>
    request({
        url: '/api/member/hospitalList',
        method: 'post',
        data,
    })

export const getMedicalHistoryData = data =>
    request({
        url: '/api/third/mobileDoctorData',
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
