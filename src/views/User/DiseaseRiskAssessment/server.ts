export type DiseaseRiskLevel = 'low' | 'medium' | 'high'

export interface DiseaseRiskAssessmentItem {
    id: string
    title: string
    level: DiseaseRiskLevel
    levelText: string
    assessTime: string
}

export interface DiseaseRiskAssessmentQuery {
    risk_level?: DiseaseRiskLevel | ''
    assess_date?: string
}

export const RISK_LEVEL_OPTIONS: Array<{ label: string, value: DiseaseRiskLevel | '' }> = [
    { label: '全部', value: '' },
    { label: '低危', value: 'low' },
    { label: '中危', value: 'medium' },
    { label: '高危', value: 'high' },
]

const mockList: DiseaseRiskAssessmentItem[] = [
    { id: 'dra-001', title: '糖尿病风险评估', level: 'low', levelText: '低危', assessTime: '2025-02-02 12:12' },
    { id: 'dra-002', title: '高血压风险评估', level: 'medium', levelText: '中危', assessTime: '2025-02-02 12:12' },
    { id: 'dra-003', title: '肺癌风险评估', level: 'high', levelText: '高危', assessTime: '2025-02-02 12:12' },
    { id: 'dra-004', title: '冠心病风险评估', level: 'low', levelText: '低危', assessTime: '2025-01-18 09:30' },
    { id: 'dra-005', title: '脑卒中风险评估', level: 'medium', levelText: '中危', assessTime: '2025-01-15 16:20' },
    { id: 'dra-006', title: '肺癌风险评估', level: 'high', levelText: '高危', assessTime: '2025-02-02 12:12' },
    { id: 'dra-007', title: '冠心病风险评估', level: 'low', levelText: '低危', assessTime: '2025-01-18 09:30' },
    { id: 'dra-008', title: '脑卒中风险评估', level: 'medium', levelText: '中危', assessTime: '2025-01-15 16:20' },
]

export const getDiseaseRiskAssessmentList = async (
    params: DiseaseRiskAssessmentQuery & Record<string, any> = {},
) => {
    const level = params.risk_level || ''
    const date = params.assess_date || ''

    const filtered = mockList.filter((item) => {
        const hitLevel = !level || item.level === level
        const hitDate = !date || item.assessTime.startsWith(date)
        return hitLevel && hitDate
    })

    return { data: filtered }
}
