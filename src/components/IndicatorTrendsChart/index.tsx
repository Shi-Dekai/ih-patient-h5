import type { ECOption } from '@src/utils/echarts'
import type { ExtractPublicPropTypes, PropType } from 'vue'
import type { IndicatorTrendItem } from './server.ts'
import { GpmChartBloodPressure } from '@gupo-mobile/ui'
import { ChartLine } from '@src/components/ChartLine'
import { GpmEmpty, GpmLoading } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { dayjs } from '@src/utils/time.ts'
import { computed, defineComponent, ref, watch } from 'vue'
import { getIndicatorTrendsDetail, normalizeIndicatorTrendResponse } from './server.ts'
import './styles.scss'

const [name, bem] = createNamespace('IndicatorTrendsChart')
const defaultLineColors = ['#18c39c', '#0facff', '#ffaf0f']

const componentProps = {
    group: String,
    type: [String, Array] as PropType<string | string[]>,
    name: [String, Array] as PropType<string | string[]>,
    data: Array as PropType<IndicatorTrendItem[][]>,
    requestParams: Object as PropType<Record<string, any>>,
    request: Function as PropType<(params: Record<string, any>) => Promise<any>>,
    onDataChange: Function as PropType<(data: IndicatorTrendItem[][]) => void>,
    hideLegend: Boolean,
    dateFormat: {
        type: String,
        default: 'MM-DD',
    },
    lineColors: Array as PropType<string[]>,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const formatChartDate = (date?: string, format = 'MM-DD') => date ? dayjs(date).format(format) : ''
const isBloodPressureGroup = (group?: string) => `${group || ''}`.includes('血压')
const normalizeValue = (value: number | string) => {
    const current = Number(value)
    return Number.isNaN(current) ? null : current
}

export const IndicatorTrendsChart = defineComponent(
    (props: ComponentProps) => {
        const loading = ref(false)
        const list = ref<IndicatorTrendItem[][]>([])
        let requestSequence = 0

        const resolvedLineColors = computed(() => props.lineColors?.length ? props.lineColors : defaultLineColors)

        const types = computed(() => {
            if (Array.isArray(props.type))
                return props.type.filter(Boolean)
            return props.type ? [props.type] : []
        })

        const names = computed(() => {
            if (Array.isArray(props.name))
                return props.name
            return props.name ? [props.name] : []
        })

        // TSX callers may recreate equivalent arrays and objects on each render.
        // Compare request inputs by content so unrelated renders do not refetch.
        const requestSignature = computed(() => JSON.stringify({
            requestParams: props.requestParams || {},
            types: types.value,
        }))

        const chartData = computed(() => props.data || list.value || [])
        const isEmpty = computed(() => chartData.value.every(item => !item?.length))

        const bloodPressureData = computed(() => {
            if (!isBloodPressureGroup(props.group) || chartData.value.length < 2)
                return []

            return chartData.value.slice(0, 2).map(item =>
                item.map(point => ({
                    ...point,
                    value: Number.parseInt(`${point.value}`, 10) || 0,
                    date: formatChartDate(point.date, props.dateFormat),
                })),
            )
        })

        const chartOptions = computed<ECOption>(() => {
            if (isBloodPressureGroup(props.group) || isEmpty.value)
                return {}

            const xAxisData = (chartData.value.find(item => item?.length) || []).map(item => formatChartDate(item.date, props.dateFormat))

            return {
                grid: {
                    left: '10%',
                    right: '6%',
                    top: '10%',
                    bottom: '18%',
                },
                legend: {
                    show: !props.hideLegend && chartData.value.length > 1,
                    selectedMode: false,
                    bottom: 0,
                },
                tooltip: {
                    confine: true,
                },
                xAxis: {
                    data: xAxisData,
                },
                yAxis: {
                    position: 'left',
                },
                series: chartData.value.map((item, index) => {
                    const color = resolvedLineColors.value[index] || resolvedLineColors.value[resolvedLineColors.value.length - 1]
                    return {
                        name: names.value[index] || names.value[0] || '',
                        type: 'line',
                        smooth: true,
                        symbol: 'circle',
                        symbolSize: 6,
                        itemStyle: {
                            color,
                        },
                        lineStyle: {
                            color,
                            width: 2,
                        },
                        areaStyle: {
                            color: `${color}1F`,
                        },
                        data: item.map(point => normalizeValue(point.value)),
                    }
                }),
            }
        })

        const fetchChartData = async () => {
            if (props.data) {
                list.value = []
                return
            }

            if (!types.value.length) {
                list.value = []
                return
            }

            const currentSequence = ++requestSequence
            loading.value = true

            const request = props.request || getIndicatorTrendsDetail
            const entries = await Promise.all(
                types.value.map(async (type) => {
                    const response = await request({
                        ...(props.requestParams || {}),
                        field_code: type,
                        metric_id: type,
                    })
                    return normalizeIndicatorTrendResponse(response)
                }),
            )

            if (currentSequence !== requestSequence)
                return
            list.value = entries
            loading.value = false
        }

        watch(
            [() => props.data, () => props.request, requestSignature],
            () => {
                fetchChartData()
            },
            { immediate: true },
        )

        watch(
            chartData,
            (data) => {
                props.onDataChange?.(data)
            },
            { deep: true, immediate: true },
        )

        return () => (
            <div class={bem()}>
                {
                    loading.value
                        ? (
                                <div class={bem('state')}>
                                    <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                </div>
                            )
                        : isEmpty.value
                            ? (
                                    <div class={bem('state')}>
                                        <GpmEmpty title="暂无数据" description="当前筛选范围内暂无指标记录" />
                                    </div>
                                )
                            : isBloodPressureGroup(props.group)
                                ? <GpmChartBloodPressure data={bloodPressureData.value} autoShowTip toolTipVisible={false} />
                                : <ChartLine option={chartOptions.value} autoShowTip />
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default IndicatorTrendsChart
