import HealthyAnalysis from '@src/views/HealthProfile/Tabs/HealthyAnalysis'
import HealthyMonitor from '@src/views/HealthProfile/Tabs/HealthyMonitor'
import LifeHabit from '@src/views/HealthProfile/Tabs/LifeHabit'
import MedicalHospitalize from '@src/views/HealthProfile/Tabs/MedicalHospitalize'
import RiskPrediction from '@src/views/HealthProfile/Tabs/RiskPrediction'
import SelfManage from '@src/views/HealthProfile/Tabs/SelfManage'

export const menuMap = [
    { icon: 'healthyMonitor', title: '健康监测', component: HealthyMonitor },
    { icon: 'selfManage', title: '自我管理', component: SelfManage },
    { icon: 'lifeHabit', title: '生活习惯', component: LifeHabit },
    { icon: 'healthyBill', title: '健康账单', component: MedicalHospitalize },
    { icon: 'riskPrediction', title: '风险预测', component: RiskPrediction },
    { icon: 'healthyAnalysis', title: '健康分析', component: HealthyAnalysis },
]
