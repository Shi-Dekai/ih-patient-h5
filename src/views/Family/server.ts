import { request } from '@src/utils/request'

export const getFamilyList = data =>
    request({
        url: '/api/member/relation/list',
        method: 'post',
        data,
    })
