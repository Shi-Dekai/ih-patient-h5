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

const mockExamList: ExamReportItem[] = [
    {
        age: '53 岁',
        apply_department: '呼吸科',
        apply_doctor: '刘大伟',
        birth_date: '',
        exam_item_code: 'EXAM001',
        exam_item_name: '呼吸肌力测定',
        exam_item_result: '正常',
        exam_time: '2023-02-24 15:36',
        gender: '男',
        height: '100 cm',
        inhos_no: '--',
        nation: '--',
        patient_name: 'test2',
        report_time: '2025-02-12 12:25:25',
        report_title: '呼吸肌力测定报告',
        source_hospital: '温州中西医结合医院',
        temperature: '22.2 ℃',
        weight: '50 kg',
    },
]

const mockTestList: TestReportGroupItem[] = [
    {
        items: [
            {
                age: '61',
                gdr_nm: '男性',
                group_key: '460000000434&923928',
                inhos_no: 'IP0000029960',
                mdc_org_cd: '460000000434',
                mdc_org_nm: '三亚市人民医院',
                otpt_emg_no: '',
                ptt_nm: '王*明',
                ptt_src_cd: '3',
                ptt_src_nm: '住院',
                rfrc_vlu: '3.00-25.00',
                rslt_dcd_cd: '0',
                rslt_dcd_nm: '正常',
                rslt_flg: '',
                std_test_chd_itm_cd: '',
                std_test_chd_itm_nm: '',
                test_chd_itm_cd: 'JM338',
                test_chd_itm_nm: '血清胰岛素测定(INS)',
                test_dct_cd: '',
                test_dct_nm: '张卫国',
                test_dt: '',
                test_itm_cd: 'JM234',
                test_itm_nm: '血糖二项（空腹）',
                test_itm_tp_cd: '',
                test_itm_tp_nm: '',
                test_rcd_no: '923928',
                test_rpt_dt: '2024-06-26 10:12:00',
                test_rpt_no: '20240626G0112527',
                test_rslt: '6.320',
                test_rslt_vlu: '6.320',
                test_rslt_vlu_unt: 'mU/L',
                vst_unq_id: '8ad3d35697b5e1b14256721542cd63b7',
            },
        ],
        mdc_org_cd: '460000000434',
        mdc_org_nm: '三亚市人民医院',
        test_doctor: '三亚市人民医院',
        test_itm_cd: 'JM234',
        test_itm_nm: '血糖二项（空腹）',
        test_rpt_dt: '2024-06-26 10:12:00',
    },
]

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
    return [...examCards, ...testCards]
}

export const getReportInfoList = async (data: ReportInfoParams) => {
    try {
        const result = await taskCenterApi<ReportInfoData>({
            url: '/report-info',
            method: 'post',
            data,
        })

        return {
            data: formatCardList(result.data, data.report_type),
        }
    } catch {
        return {
            data: formatCardList(
                {
                    disease_code: 'LUNG',
                    exam_list: mockExamList,
                    org_code: '',
                    scene_code: 'LUNGCANCER',
                    test_itm_list: mockTestList,
                },
                data.report_type,
            ),
        }
    }
}
