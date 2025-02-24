import type { HealthyResult } from '@src/components/GaugeChart/server.ts'
import type { EChartsType } from 'echarts'
import type { ExtractPublicPropTypes } from 'vue'
import { getHealthyResult } from '@src/components/GaugeChart/server.ts'
import { GpmLoading } from '@src/components/UI'
import * as echarts from 'echarts'
import { defineComponent, onMounted, ref, shallowRef } from 'vue'
import './styles.scss'

const componentProps = {
    year: {
        type: Number,
        default: undefined,
    },
    yearTips: {
        type: String,
        default: '',
    },
    onScore: {
        type: Function,
    },
    onField: {
        type: Function,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const GaugeChart = defineComponent(
    (props: ComponentProps) => {
        const loading = ref(false)
        const empty = ref('')
        const myEcharts = shallowRef<EChartsType>()
        const detail = ref<Partial<HealthyResult>>({})

        const initChart = async () => {
            loading.value = true
            const { data } = await getHealthyResult({ year: props.year })
            props.onScore?.(data.score)
            props.onField?.(data.has_filed)
            if (!data.has_filed) {
                empty.value = '请先前往社区、街道卫生服务中心建立居民健康档案，我们将会根据您的各方面健康信息评估您的个人健康指数~'
                return
            }
            if (Number(data.score) === 0) {
                empty.value = props.year
                    ? '本年度无健康指数，请在页面右上角切换其他年份查看健康指数～'
                    : '还未生成数据，请过段时间再查询~'
                return
            }
            detail.value = data
            loading.value = false
            const options = {
                title: {
                    text: data.score_content,
                    left: 'center',
                    top: '44%',
                    textStyle: {
                        fontSize: 14,
                    },
                },
                series: [
                    {
                        type: 'gauge',
                        startAngle: 177,
                        endAngle: 0,
                        min: 0,
                        max: 950,
                        splitNumber: 6,
                        radius: '150%',
                        center: ['50%', '80%'],
                        itemStyle: {
                            color: '#01D5C4',
                        },
                        progress: {
                            show: true,
                            width: 10,
                            roundCap: true,
                        },
                        pointer: {
                            show: false,
                        },
                        axisLine: {
                            lineStyle: {
                                width: 41,
                                color: [
                                    [0, '#f7f7f7'],
                                    [1, '#f7f7f7'],
                                ],
                            },
                        },
                        axisTick: {
                            show: false,
                        },
                        splitLine: {
                            show: false,
                        },
                        axisLabel: {
                            show: false,
                        },
                        anchor: {
                            show: false,
                        },
                        title: {
                            show: false,
                        },
                        label: {},
                        detail: {
                            valueAnimation: true,
                            width: '60%',
                            lineHeight: 40,
                            borderRadius: 8,
                            offsetCenter: [0, '-15%'],
                            fontSize: 17,
                            fontWeight: 'bolder',
                            formatter: '{value}{unit|分 }',
                            color: 'inherit',
                            rich: {
                                unit: {
                                    fontSize: 12,
                                },
                            },
                        },
                        data: [
                            {
                                value: data.score,
                            },
                        ],
                    },
                    {
                        type: 'gauge',
                        startAngle: 180,
                        endAngle: 0,
                        min: 0,
                        max: 950,
                        splitNumber: 6,
                        radius: '150%',
                        center: ['50%', '80%'],
                        itemStyle: {
                            color: '#01D5C4',
                        },
                        progress: {
                            show: false,
                        },
                        pointer: {
                            show: false,
                        },
                        axisLine: {
                            lineStyle: {
                                width: 41,
                                color: [
                                    [0, '#f7f7f7'],
                                    [1, '#f7f7f7'],
                                ],
                            },
                        },
                        axisTick: {
                            show: false,
                        },
                        splitLine: {
                            distance: -41,
                            length: '20%',
                            lineStyle: {
                                width: 2,
                                color: '#e7e7e7',
                            },
                        },
                        axisLabel: {
                            show: false,
                        },
                        anchor: {
                            show: false,
                        },
                        title: {
                            show: false,
                        },
                    },
                ],
            }
            myEcharts.value?.setOption(options)
        }

        onMounted(() => {
            setTimeout(() => {
                myEcharts.value = echarts.init(document.querySelector('.myGaugeChart') as HTMLElement)
                initChart()
            }, 300)
        })

        return () => (
            <div>
                {empty.value ? (
                    <p class="myGaugeChart empty">{empty.value}</p>
                ) : (
                    <div>
                        <div style={{ display: loading.value ? 'none' : 'block' }}>
                            <div class="myGaugeChart"></div>
                            {props.year === undefined ? (
                                <div class="myGaugeChartTips">
                                    <div class="myGaugeChartTips-item">
                                        <p>
                                            <label>血压控制</label>
                                            {detail.value.bld_prs}
                                        </p>
                                        <p>
                                            <label>体质状况</label>
                                            {detail.value.physique}
                                        </p>
                                    </div>
                                    <div class="myGaugeChartTips-item">
                                        <p>
                                            <label>血糖控制</label>
                                            {detail.value.fbg}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div class="myGaugeChartTips text">{props.yearTips}</div>
                            )}
                        </div>
                        {loading.value && (
                            <div class="myGaugeChart loading">
                                <GpmLoading vertical>加载中...</GpmLoading>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )
    },
    { name: 'GaugeChart', props: componentProps },
)
