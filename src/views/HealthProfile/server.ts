import { request } from '@src/utils/request'

const baseURL = import.meta.env.VITE_APP_API_URL_STANDARD

export const getNeedScan = () =>
    request<{ need_scan: number }>({
        baseURL,
        url: '/api/health-portrait/scan',
        method: 'get',
    })

export interface BubbleList {
    color: string
    name: string
    value: string
}

export interface Bubble {
    list: BubbleList[]
    uptime: number
}

export const getBubble = (params: { year?: number }) =>
    request<Bubble>({
        baseURL,
        url: '/api/health-portrait/bubble',
        method: 'get',
        params,
    })

export interface SelfManageBaseItem {
    hgt: string
    wgt: string
    bmi: string
    wstl: string
    hrt_rate: string
    stlc_prs: string
    stlc_tag: string
    dtlc_prs: string
    dtlc_tag: string
    fbg: string
    fbg_tag: string
    hgb: string
}

export interface SelfManageBase {
    uptime: string
    current: SelfManageBaseItem
    last: SelfManageBaseItem
}

export const getSelfManageBase = () =>
    request<SelfManageBase>({
        baseURL,
        url: '/api/health-portrait/basic-info',
        method: 'get',
    })

export interface SelfManageChartItem {
    name: string
    value: string
    date: number
    tag: string
    value_type: 0 | 1 | 2 | 3
}

export const getSelfManageChart = (params: { type: string, year?: string, size?: number }) =>
    request<SelfManageChartItem[][]>({
        baseURL,
        url: '/api/health-portrait/trend-chart',
        method: 'get',
        multiple: true,
        params,
    })

export interface LifeHabitItem {
    current: string | string[]
    last: string | string[]
}

export interface LifeHabit {
    smoking: LifeHabitItem
    drinking: LifeHabitItem
    running: LifeHabitItem
    salt: LifeHabitItem
    oil: LifeHabitItem
    uptime: string
}

export const getLifeHabit = () =>
    request<LifeHabit>({
        baseURL,
        url: '/api/health-portrait/live-info',
        method: 'get',
    })

export interface MedicalHospitalizeList {
    org_id: string
    bsns_no: string
    deptname: string
    doctorname: string
    dses_nm: string
    vst_dt: number
    ptt_tp: string
    org_name: string
    has_fy: boolean
    fee_info: {
        slf_fee: string
        mdc_fee: string
    }
}

export interface MedicalHospitalizePaginate {
    current_page: number
    page_size: number
    total: number
}

export interface MedicalHospitalize {
    list: MedicalHospitalizeList[]
    paginate: MedicalHospitalizePaginate
}

export const getMedicalHospitalize = (params: { per_page?: number, page?: number, min_time?: string, max_time?: string }) =>
    request<MedicalHospitalize>({
        baseURL,
        url: '/api/health-portrait/medical-track',
        method: 'get',
        params,
    })

export const getMedicalHospitalizeDetail = (params: { org_id?: string, bsns_no?: string, ptt_tp?: string, year?: number }) =>
    request<MedicalCostDetail[]>({
        baseURL,
        url: '/api/health-portrait/medical-track-detail',
        method: 'get',
        params,
    })

export interface MedicalCostAnnualCost {
    total_fee: string
    tc_fee: string
    yb_fee: string
    gz_fee: string
    zf_fee: string
    yb_rate: string
}

export interface MedicalCostCostDetail {
    name: string
    item_type: string
    num: number
    fee: string
    rate: string
}

export interface MedicalCost {
    annual_cost: MedicalCostAnnualCost
    cost_detail: MedicalCostCostDetail[]
}

export const getMedicalCost = (params: { year?: number }) =>
    request<MedicalCost>({
        baseURL,
        url: '/api/health-portrait/medical-bill',
        method: 'get',
        params,
    })

export interface MedicalCostDetail {
    name: string
    fee: string
}

export const getMedicalCostDetail = (params: { year: number, item_type: string }) =>
    request<MedicalCostDetail[]>({
        baseURL,
        url: '/api/health-portrait/medical-bill-detail',
        method: 'get',
        params,
    })

export interface HealthyAnalysisTodos {
    type: string
    title: string
    desc: string
    is_complete: number
    buttonText?: string
}

export const getHealthyAnalysisTodos = () =>
    request<HealthyAnalysisTodos[]>({
        baseURL,
        url: '/api/health-portrait/todos',
        method: 'get',
    })

export interface HealthyGuide {
    title: string
    detail: string
    risk_name: string
    risk_level: string
    self_score: number
    ideal_score: number
    propose: string
}

export const getHealthyGuide = () =>
    request<HealthyGuide[]>({
        baseURL,
        url: '/api/health-portrait/risk-profile',
        method: 'get',
    })
