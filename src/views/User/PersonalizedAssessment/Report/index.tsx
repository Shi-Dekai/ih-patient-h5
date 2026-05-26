import type { IndicatorTrendItem } from '@src/components/IndicatorTrendsChart/server.ts'
import type {
    BaseEvaluationReportAbnormalItem,
    EvaluationReportDetail,
    EvaluationReportMetricItem,
} from '@src/views/User/PersonalizedAssessment/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { IndicatorTrendsChart } from '@src/components/IndicatorTrendsChart'
import { GpmEmpty, GpmLoading } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { baseEvaluationReportGetById, endEvaluationReportGetById } from '@src/views/User/PersonalizedAssessment/server.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserPersonalizedAssessmentReport')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>
type ReportStage = 0 | 9

const genderMap: Record<string, string> = {
    0: '未知',
    1: '男',
    2: '女',
    9: '未说明',
}

const getFirstText = (...values: unknown[]) =>
    values
        .map(value => `${value ?? ''}`.trim())
        .find(Boolean)
        || '-'

const normalizeGender = (value: unknown) => {
    const text = `${value ?? ''}`.trim()
    return genderMap[text] || text || '-'
}

const normalizeAge = (value: unknown) => {
    const text = `${value ?? ''}`.trim()
    return text ? `${text}岁` : '-'
}

const normalizeAbnormalItems = (detail: EvaluationReportDetail): BaseEvaluationReportAbnormalItem[] => {
    const list = detail?.abnormal_items || detail?.abnormalItems || []
    return Array.isArray(list) ? list : []
}

const getDepartmentFromExtraInfo = (value: EvaluationReportDetail['extra_info'] | EvaluationReportDetail['extraInfo']) => {
    if (!value || Array.isArray(value))
        return ''
    return `${value.department || ''}`.trim()
}

const getMetricId = (item: EvaluationReportMetricItem) =>
    `${item.metric_id || item.target_field_name || ''}`.trim()

const getMetricTitle = (item: EvaluationReportMetricItem) =>
    `${item.title || item.target_name || item.target_field_name || item.metric_id || ''}`.trim()

const normalizeMetricItems = (detail: EvaluationReportDetail): EvaluationReportMetricItem[] => {
    const list = Array.isArray(detail?.eval_items) ? detail.eval_items : []

    return list
        .map((item, index) => ({
            ...item,
            sort: Number(item.sort ?? index + 1),
        }))
        .filter(item => !!getMetricId(item))
        .sort((a, b) => Number(a.sort || 0) - Number(b.sort || 0))
}

const normalizeTrendItems = (item: EvaluationReportMetricItem): IndicatorTrendItem[] => {
    const list = item.items || item.eval_items || item.trend_items || item.trendItems || item.list || item.data || []
    return (Array.isArray(list) ? list : []).map(point => ({
        date: point.date || `${point.datetime || point.record_date || point.create_time || ''}`.slice(0, 10),
        value: point.value ?? '',
        tag: point.datetime,
    }))
}

export const UserPersonalizedAssessmentReport = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const storeUser = useStoreUser()
        const loading = ref(false)
        const detail = ref<EvaluationReportDetail>({})

        const stage = computed<ReportStage>(() => route.query.stage === '9' ? 9 : 0)
        const reportId = computed(() => `${route.query.id || ''}`.trim())
        const reportTitle = computed(() => stage.value === 0 ? '基线评估报告' : '结局评估报告')
        const summaryTitle = computed(() => stage.value === 0 ? '核心问题及解读' : '结局评估总结')

        const patientName = computed(() => getFirstText(detail.value.patient_name, detail.value.patientName, storeUser.user.real_name, storeUser.user.name))
        const patientGender = computed(() => normalizeGender(detail.value.gender || storeUser.user.gender))
        const patientAge = computed(() => normalizeAge(detail.value.age || storeUser.user.age))
        const department = computed(() => getFirstText(
            getDepartmentFromExtraInfo(detail.value.extra_info),
            getDepartmentFromExtraInfo(detail.value.extraInfo),
            detail.value.department,
            detail.value.department_name,
            detail.value.dept_name,
        ))
        const managerName = computed(() => getFirstText(detail.value.manager_name, detail.value.managerName, detail.value.evaluator, detail.value.evaluator_name))
        const reportTime = computed(() => getFirstText(detail.value.create_time, detail.value.createTime, detail.value.report_time, detail.value.reportTime))
        const doctorOpinion = computed(() => getFirstText(detail.value.doctor_opinion, detail.value.doctorOpinion))
        const summaryContent = computed(() => getFirstText(detail.value.content, detail.value.summary))
        const abnormalItems = computed(() => normalizeAbnormalItems(detail.value))
        const metricItems = computed(() => normalizeMetricItems(detail.value))

        const reportRequestParams = computed(() => ({
            id: reportId.value,
            project_id: `${route.query.project_id || ''}`.trim(),
            plan_id: `${route.query.user_plan_id || route.query.plan_id || ''}`.trim(),
            user_project_id: `${route.query.user_project_id || ''}`.trim(),
            empi: `${route.query.empi || storeUser.user.account_id || ''}`.trim(),
            patient_id: `${route.query.patient_id || storeUser.user.member_id || ''}`.trim(),
        }))

        const detailGet = async () => {
            if (!reportId.value) {
                detail.value = {}
                return
            }

            loading.value = true
            try {
                const request = stage.value === 0 ? baseEvaluationReportGetById : endEvaluationReportGetById
                const { data } = await request(reportRequestParams.value)
                detail.value = data || {}
            } finally {
                loading.value = false
            }
        }

        onMounted(() => {
            detailGet()
        })

        return () => (
            <div class={bem()}>
                <div class={bem('header')}>
                    <h1 class={bem('title')}>{reportTitle.value}</h1>
                    <div class={bem('headerInfo')}>
                        <p class={bem('infoItem')}>
                            <span class={bem('infoLabel')}>患者姓名：</span>
                            <span class={bem('infoValue')}>
                                {patientName.value}
                                {'  '}
                                {patientGender.value}
                                {'  '}
                                {patientAge.value}
                            </span>
                        </p>
                        <p class={bem('infoItem')}>
                            <span class={bem('infoLabel')}>科室：</span>
                            <span class={bem('infoValue')}>{department.value}</span>
                        </p>
                    </div>
                </div>

                <div class={bem('content')}>
                    <div class={bem('card')}>
                        {
                            loading.value
                                ? (
                                        <div class={bem('loading')}>
                                            <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                        </div>
                                    )
                                : stage.value === 0
                                    ? (
                                            <>
                                                <section class={bem('section')}>
                                                    <h2 class={bem('sectionTitle')}>主要异常指标：</h2>
                                                    {
                                                        abnormalItems.value.length
                                                            ? (
                                                                    <div class={bem('table')}>
                                                                        <div class={bem('tableHeader')}>
                                                                            <div class={bem('tableName')}>指标名称</div>
                                                                            <div class={bem('tableResult')}>结果</div>
                                                                        </div>
                                                                        {abnormalItems.value.map((item, index) => (
                                                                            <div class={bem('tableRow')} key={`${item.code || item.name || index}`}>
                                                                                <div class={bem('tableName')}>
                                                                                    <div class={bem('metricName')}>{getFirstText(item.code, item.unit)}</div>
                                                                                    {
                                                                                        `${item.hint || ''}`.trim()
                                                                                            ? <div class={bem('metricHint')}>{item.hint}</div>
                                                                                            : null
                                                                                    }
                                                                                </div>
                                                                                <div class={bem('tableResult')}>{getFirstText(item.name, item.value)}</div>
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )
                                                            : <GpmEmpty description="暂无异常指标" />
                                                    }
                                                </section>
                                                <section class={bem('section')} style={{ paddingBottom: '12px' }}>
                                                    <h2 class={bem('sectionTitle')}>
                                                        {summaryTitle.value}
                                                        ：
                                                    </h2>
                                                    <div class={bem('plainText')}>{summaryContent.value}</div>
                                                </section>
                                            </>
                                        )
                                    : (
                                            <>
                                                <section class={bem('section')}>
                                                    <h2 class={bem('sectionTitle')}>评估指标变化：</h2>
                                                    {
                                                        metricItems.value.length
                                                            ? (
                                                                    <div class={bem('trendList')}>
                                                                        {metricItems.value.map((item, index) => (
                                                                            <div class={bem('trendItem')} key={`${getMetricId(item)}-${index}`}>
                                                                                <div class={bem('trendTitle')}>
                                                                                    {`${getMetricTitle(item)}${getMetricTitle(item).includes('趋势') ? '' : '趋势'}`}
                                                                                </div>
                                                                                <IndicatorTrendsChart
                                                                                    data={[normalizeTrendItems(item)]}
                                                                                    name={[getMetricTitle(item)]}
                                                                                    hideLegend
                                                                                    dateFormat="MM.DD"
                                                                                />
                                                                            </div>
                                                                        ))}
                                                                    </div>
                                                                )
                                                            : <GpmEmpty description="暂无评估指标变化" />
                                                    }
                                                </section>
                                                <section class={bem('section')}>
                                                    <h2 class={bem('sectionTitle')}>
                                                        {summaryTitle.value}
                                                        ：
                                                    </h2>
                                                    <div class={bem('plainText')}>{summaryContent.value}</div>
                                                </section>
                                            </>
                                        )
                        }

                        <section class={bem('section')}>
                            <h2 class={bem('sectionTitle')}>医师意见：</h2>
                            <div class={bem('plainText')}>{doctorOpinion.value}</div>
                        </section>

                        <div class={bem('meta')}>
                            <div class={bem('metaRow')}>
                                <span class={bem('metaLabel')}>评估人：</span>
                                <span class={bem('metaValue')}>{managerName.value}</span>
                            </div>
                            <div class={bem('metaRow')}>
                                <span class={bem('metaLabel')}>报告时间：</span>
                                <span class={bem('metaValue')}>{reportTime.value}</span>
                            </div>
                        </div>

                        <div class={bem('note')}>注：报告结果仅代表当时评估情况。</div>
                    </div>
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserPersonalizedAssessmentReport
