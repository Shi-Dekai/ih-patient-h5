import type { SelfManageChartItem } from '@src/views/HealthProfile/server.ts'
import { showDialog } from '@src/utils/dialog.ts'

export const calculateTrend = (last: string, current: string) =>
    current === '--' || current === '-' || last === '--' || last === '-' || (Number(current) === 0 && Number(last) === 0)
        ? ''
        : current === last
            ? '' /* 这里之前的值是 equal */
            : Number(current) - Number(last) > 0
                ? 'rise'
                : 'fall'

export const calculateHealthyLevelByScore = (score: number) =>
    score > 300 && score < 500
        ? '较差'
        : score > 500 && score < 600
            ? '中等'
            : score > 600 && score < 700
                ? '良好'
                : score > 700 && score < 750
                    ? '优秀'
                    : score > 750 && score < 950
                        ? '极好'
                        : ''

export const showGaugeChartTips = () =>
    showDialog({
        title: '个人健康指数分值说明',
        message:
            '个人健康指数是综合居民的年龄、性别、体质指数、腰围、血压、血糖、血脂、高同型半胱氨酸血症、高尿酸血症、家族史、生活习惯、心理疾病、靶器官损害、伴发临床疾病等方面进行量化赋分，建立健康状况评估模型，计算出个人健康指数，取值区间为0到1000分。主要用于量化评估高血压、糖尿病及相关因素对个体健康风险程度，分值较高者，健康状况相对较好；分值较低者，健康状况相对较差。',
        confirmButtonText: '我知道了',
    })

export const getRiseOrFallType = (type: SelfManageChartItem['value_type']) => {
    const typeMap = { 1: 'rise', 3: 'fall' }
    return typeMap[type as keyof typeof typeMap]
}
