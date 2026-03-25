export interface DrugPrescriptionItem {
    id: number
    drugName: string
    usage: string
    dosage: string
    frequency: string
    startDate: string
    endDate: string
}

export interface DrugPrescriptionParams {
    keyword?: string
}

const mockList: DrugPrescriptionItem[] = [
    {
        id: 1,
        drugName: '氢溴酸右美沙芬片/150ml*1瓶',
        usage: '口服',
        dosage: '0.1g*100片',
        frequency: '每天3次',
        startDate: '2023-02-23',
        endDate: '2023-03-23',
    },
    {
        id: 2,
        drugName: '氢溴酸右美沙芬片/150ml*1瓶',
        usage: '口服',
        dosage: '0.1g*100片',
        frequency: '每天3次',
        startDate: '2023-02-23',
        endDate: '2023-03-23',
    },
]

export const getDrugPrescriptionList = async (params: DrugPrescriptionParams = {}) => {
    const keyword = params.keyword?.trim()
    const data = keyword ? mockList.filter(item => item.drugName.includes(keyword)) : mockList
    return Promise.resolve({ data })
}
