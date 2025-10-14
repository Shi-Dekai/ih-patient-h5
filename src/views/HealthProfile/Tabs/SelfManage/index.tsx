import type { SelfManageBase, SelfManageChartItem } from '@src/views/HealthProfile/server'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmChartBloodPressure } from '@gupo-mobile/ui'
import { closeToast, showLoadingToast } from '@src/utils/toast'
import { BasicInfoCard } from '@src/views/HealthProfile/components/BasicInfoCard'
import { BubbleTips } from '@src/views/HealthProfile/components/BubbleTips'
import { CustomCard } from '@src/views/HealthProfile/components/CustomCard'
import { SelfManageChart } from '@src/views/HealthProfile/components/SelfManageChart'
import { getSelfManageBase, getSelfManageChart } from '@src/views/HealthProfile/server'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import './styles.scss'

const componentProps = {
    typeIndex: {
        type: Number,
        required: true,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const compared = ref(false)
        const selfManageBase = ref<Partial<SelfManageBase>>({})
        const charts = reactive({
            bmi: { title: 'BMI变化情况', data: [] as SelfManageChartItem[][], loading: false, lineColor: '#FFAA00', default: 22 },
            bld_prs: { title: '血压变化情况', data: [], loading: false, lineColor: ['#FF3E6C', '#0FACFF'], default: 170, unit: 'mmHg' },
            fbg: { title: '血糖变化情况', data: [], loading: false, lineColor: '#FFAA00', default: 6.5, unit: 'mmol/L' },
            hrt_rate: { title: '心率变化情况', data: [], loading: false, lineColor: '#46D9EC', default: 100, unit: '次/分' },
        })

        const info = computed(() => {
            const { current, last } = selfManageBase.value
            return [
                { label: '身高', icon: 'healthyProfile/height', currentValue: current?.hgt, lastValue: last?.hgt, unit: 'cm' },
                { label: '体重', icon: 'healthyProfile/weight', currentValue: current?.wgt, lastValue: last?.wgt, unit: 'kg' },
                { label: 'BMI指数', icon: 'healthyProfile/bmi', currentValue: current?.bmi, lastValue: last?.bmi },
                { label: '腰围', icon: 'healthyProfile/waist', currentValue: current?.wstl, lastValue: last?.wstl, unit: 'cm' },
                {
                    label: '血压',
                    icon: 'healthyProfile/bloodPressure',
                    hideComparedIcon: true as boolean,
                    tag: current?.dtlc_tag,
                    currentValue: `${current?.stlc_prs || '-'}/${current?.dtlc_prs || '-'}`,
                    lastValue: `${last?.stlc_prs || '-'}/${last?.dtlc_prs || '-'}`,
                    unit: 'mmHg',
                },
                { label: '心率', icon: 'healthyProfile/heart', currentValue: current?.hrt_rate, lastValue: last?.hrt_rate, unit: '次/分' },
                { label: '血糖', icon: 'healthyProfile/bloodSugar', currentValue: current?.fbg, lastValue: last?.fbg, unit: 'mmol/L', tag: current?.fbg_tag },
                { label: '糖化血红蛋白', icon: 'healthyProfile/sugarBlood', currentValue: current?.hgb, lastValue: last?.hgb, unit: 'mmol/L' },
            ]
        })

        const selfManageBaseGet = async () => {
            showLoadingToast()
            const { data } = await getSelfManageBase()
            closeToast()
            selfManageBase.value = data
        }

        const getChartData = () => {
            (Object.keys(charts) as Array<keyof typeof charts>).map(async (type) => {
                charts[type].loading = true
                const { data } = await getSelfManageChart({ type }).finally(() => (charts[type].loading = false))
                charts[type].data = data
            })
        }

        onMounted(() => {
            getChartData()
            selfManageBaseGet()
        })

        return () => (
            <section class="healthProfileSelfManage">
                <BubbleTips typeIndex={props.typeIndex} text="是指你对自己身体状况的记录，记录中的信息可以让家庭医生更加准确了解你的身体状况。" />
                <CustomCard
                    title="基本信息"
                    compared={compared.value}
                    v-slots={{
                        headerExtra: () => (
                            <span class="healthProfileSelfManage-headerExtra">
                                共
                                {' '}
                                <em>{info.value.length}</em>
                                {' '}
                                项
                            </span>
                        ),
                    }}
                >
                    <BasicInfoCard compared={compared.value} info={info.value} />
                    <p class="updateTime">
                        更新时间:
                        {selfManageBase.value.uptime || '--'}
                    </p>
                </CustomCard>
                <div class="healthProfileSelfManage-charts">
                    {charts.bmi.data.length > 0 && (
                        <CustomCard hiddenHeader>
                            <div class="healthProfileSelfManage-cardHead">
                                <p>
                                    BMI
                                    <span>kg/㎡</span>
                                </p>
                            </div>
                            <SelfManageChart {...charts.bmi} />
                        </CustomCard>
                    )}
                    {charts.bld_prs.data.length > 0 && (
                        <CustomCard hiddenHeader>
                            <div class="healthProfileSelfManage-cardHead">
                                <p>
                                    血压
                                    <span>mmHg</span>
                                </p>
                                <em>
                                    <span class="error">异常</span>
                                    <span>正常</span>
                                </em>
                            </div>
                            <GpmChartBloodPressure data={charts.bld_prs.data} />
                        </CustomCard>
                    )}
                    {charts.fbg.data.length > 0 && (
                        <CustomCard hiddenHeader>
                            <div class="healthProfileSelfManage-cardHead">
                                <p>
                                    血糖
                                    <span>mmol/L</span>
                                </p>
                                <em>
                                    <span class="error">高</span>
                                    <span>正常</span>
                                    <span class="warn">低</span>
                                </em>
                            </div>
                            <SelfManageChart {...charts.fbg} />
                        </CustomCard>
                    )}
                    {charts.hrt_rate.data.length > 0 && (
                        <CustomCard hiddenHeader>
                            <div class="healthProfileSelfManage-cardHead">
                                <p>
                                    心率
                                    <span>次/分</span>
                                </p>
                            </div>
                            <SelfManageChart {...charts.hrt_rate} />
                        </CustomCard>
                    )}
                </div>
            </section>
        )
    },
    { name: 'SelfManage', props: componentProps },
)
