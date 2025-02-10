import HealthyAnalysis from '@/views/HealthProfile/Tabs/HealthyAnalysis'
import HealthyMonitor from '@/views/HealthProfile/Tabs/HealthyMonitor'
import LifeHabit from '@/views/HealthProfile/Tabs/LifeHabit'
import MedicalHospitalize from '@/views/HealthProfile/Tabs/MedicalHospitalize'
import RiskPrediction from '@/views/HealthProfile/Tabs/RiskPrediction'
import SelfManage from '@/views/HealthProfile/Tabs/SelfManage'

export const menuMap = [
    { icon: 'healthyMonitor', title: '健康监测', component: HealthyMonitor },
    { icon: 'selfManage', title: '自我管理', component: SelfManage },
    { icon: 'lifeHabit', title: '生活习惯', component: LifeHabit },
    { icon: 'healthyBill', title: '健康账单', component: MedicalHospitalize },
    { icon: 'riskPrediction', title: '风险预测', component: RiskPrediction },
    { icon: 'healthyAnalysis', title: '健康分析', component: HealthyAnalysis },
]
