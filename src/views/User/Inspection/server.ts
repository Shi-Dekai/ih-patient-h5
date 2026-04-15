import { taskCenterApi } from '@src/api/modules/auth.ts'

export interface ReportInfoParams {
    report_start_date?: string
    report_end_date?: string
    report_type?: string
}

export interface ExamReportItem {
    age: string
    apply_department: string
    apply_doctor: string
    birth_date: string
    exam_item_code: string
    exam_item_name: string
    exam_item_result: string
    exam_time: string
    gender: string
    height: string
    inhos_no: string
    nation: string
    patient_name: string
    report_time: string
    report_title: string
    source_hospital: string
    temperature: string
    weight: string
}

export interface TestReportDetailItem {
    age: string
    gdr_nm: string
    group_key: string
    inhos_no: string
    mdc_org_cd: string
    mdc_org_nm: string
    otpt_emg_no: string
    ptt_nm: string
    ptt_src_cd: string
    ptt_src_nm: string
    rfrc_vlu: string
    rslt_dcd_cd: string
    rslt_dcd_nm: string
    rslt_flg: string
    std_test_chd_itm_cd: string
    std_test_chd_itm_nm: string
    test_chd_itm_cd: string
    test_chd_itm_nm: string
    test_dct_cd: string
    test_dct_nm: string
    test_dt: string
    test_itm_cd: string
    test_itm_nm: string
    test_itm_tp_cd: string
    test_itm_tp_nm: string
    test_rcd_no: string
    test_rpt_dt: string
    test_rpt_no: string
    test_rslt: string
    test_rslt_vlu: string
    test_rslt_vlu_unt: string
    vst_unq_id: string
}

export interface TestReportGroupItem {
    items: TestReportDetailItem[]
    mdc_org_cd: string
    mdc_org_nm: string
    test_doctor: string
    test_itm_cd: string
    test_itm_nm: string
    test_rpt_dt: string
}

interface ReportInfoData {
    disease_code: string
    exam_list: ExamReportItem[]
    org_code: string
    scene_code: string
    test_itm_list: TestReportGroupItem[]
}

export interface InspectionCardItem {
    id: string
    itemType: 'exam' | 'test'
    title: string
    typeLabel: '检查' | '检验'
    reportTime: string
    abnormalCount?: number
    rawData: ExamReportItem | TestReportGroupItem
}

const formatCardList = (data: ReportInfoData, reportType?: string) => {
    const examCards: InspectionCardItem[] = (data.exam_list || []).map(item => ({
        id: item.exam_item_code || item.report_time || item.exam_time,
        itemType: 'exam',
        title: item.exam_item_name || item.report_title || '-',
        typeLabel: '检查',
        reportTime: item.report_time || item.exam_time || '-',
        rawData: item,
    }))

    const testCards: InspectionCardItem[] = (data.test_itm_list || []).map(item => ({
        id: item.test_itm_cd || item.test_rpt_dt || item.mdc_org_cd,
        itemType: 'test',
        title: item.test_itm_nm || '-',
        typeLabel: '检验',
        reportTime: item.test_rpt_dt || '-',
        abnormalCount: item.items?.length || 0,
        rawData: item,
    }))

    if (reportType === '1')
        return examCards
    if (reportType === '2')
        return testCards
    return [...examCards, ...testCards].sort((a, b) => new Date(b.reportTime).getTime() - new Date(a.reportTime).getTime())
}

export const getReportInfoList = async (data: ReportInfoParams) => {
    const result = await taskCenterApi<ReportInfoData>({
        url: '/report-info',
        method: 'post',
        data,
    })

    return {
        data: formatCardList(result.data, data.report_type),
    }
}
