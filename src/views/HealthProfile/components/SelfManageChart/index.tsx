import type { SelfManageChartItem } from '@src/views/HealthProfile/server.ts'
import type { ExtractPublicPropTypes, PropType } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { ChartLine } from '@src/components/ChartLine'
import { GpmButton, GpmEmpty } from '@src/components/UI'
import { router } from '@src/router'
import { OPACITY } from '@src/utils/dict.ts'
import { formatTime } from '@src/utils/time'
import * as echarts from 'echarts'
import { defineComponent, nextTick, ref, watch } from 'vue'

const masterColor = '#1de1bc'
const componentProps = {
    title: {
        type: [String, Array] as PropType<string | string[]>,
    },
    data: Array as PropType<SelfManageChartItem[][]>,
    lineColor: [String, Array] as PropType<string | string[]>,
    areaStyle: [String, Array] as PropType<string | string[]>,
    loading: Boolean,
    validateColor: [Function, Array, String] as PropType<((a: number, b: Record<any, any>) => boolean | string) | string[] | string>,
    extraOptions: Object,
    autoShowTip: Boolean,
    unit: {
        type: String,
        default: '',
    },
    showTitle: Boolean,
    default: Number,
    emptyTitle: String,
    emptyDes: String,
    emptyLink: [String, Object] as PropType<string | RouteLocationRaw>,
    onAxisPointerChange: Function, // 注册事件处理函数
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const SelfManageChart = defineComponent(
    (props: ComponentProps) => {
        const chartOptions = ref({})
        const setChartOptions = (data: SelfManageChartItem[][]) => {
            chartOptions.value = {
                title: { show: props.showTitle },
                grid: {
                    left: '9%',
                    right: '0',
                    bottom: '12%',
                    top: '12%',
                },
                label: {
                    show: true,
                    position: 'top',
                    color: masterColor,
                },
                tooltip: {
                    confine: true,
                    formatter: (params: any) => {
                        let str = `${params[0].axisValueLabel || ''}<br/>`
                        params.map((item: any) => {
                            props.onAxisPointerChange?.(item)
                            str += `${item.marker}${item.seriesName}: ${item.value}${props.unit}<br/>`
                        })
                        if (data[0]?.[params[0].dataIndex]?.tag) {
                            str += `数据来源：<span style="border: 0.3px solid ${masterColor};color: ${masterColor};font-size: calc(var(--font-size-footnote) - 0.53333vw);padding: 0.3em 0.7em;border-radius: 2.4vw;vertical-align: middle;">${
                                data[0][params[0].dataIndex].tag
                            }</span>`
                        }
                        return str
                    },
                },
                legend: { show: false },
                xAxis: {
                    data: (data[0] || data || []).map(v => formatTime({ time: v.date, format: 'MM-DD' })),
                },
                series: data.map((item, index) => {
                    const getDefaultColor = (color?: string | string[]) =>
                        (Object.prototype.toString.call(color) === '[object Array]' ? color as string[] : [color || masterColor, '#0FACFF', '#FFAF0F'])[index]
                    const color = getDefaultColor(props.lineColor)
                    const colorArea = getDefaultColor(props.areaStyle || props.lineColor)
                    const validateColor
                        = Object.prototype.toString.call(props.validateColor) === '[object Array]'
                            ? () => (props.validateColor as string[])?.[index]
                            : typeof props.validateColor === 'function'
                                ? props.validateColor
                                : () => color
                    return {
                        name: item[0].name,
                        type: 'line',
                        itemStyle: { color },
                        lineStyle: {
                            color,
                            type: 'solid',
                            width: 1,
                        },
                        emphasis: {
                            scale: true,
                            itemStyle: {
                                color, // 颜色
                                borderColor: '#fff', // 图形的描边颜色
                                borderWidth: 1, // 描边的线宽
                                shadowBlur: 1, // 图形的阴影大小
                                shadowColor: color, // 图形的阴影颜色
                            },
                            lineStyle: {
                                width: 1,
                            },
                        },
                        areaStyle: {
                            opacity: 0.5,
                            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                                {
                                    offset: 0,
                                    color: `${colorArea}${OPACITY[10]}`,
                                },
                                {
                                    offset: 1,
                                    color: `${colorArea}${OPACITY[0]}`,
                                },
                            ]),
                        },
                        data: item.map((v) => {
                            const validateColorResult = validateColor(Number(v.value), v)
                            return {
                                value: v.value,
                                label: {
                                    color: typeof validateColorResult === 'string' ? validateColorResult : (validateColorResult ? '#FF4466' : color),
                                },
                                itemStyle: {
                                    color: typeof validateColorResult === 'string' ? validateColorResult : (validateColorResult ? '#FF4466' : color),
                                },
                            }
                        }),
                        smooth: true,
                    }
                }),
                ...props.extraOptions,
            }
        }

        watch(() => props.data, () => {
            setTimeout(() => {
                nextTick(() => setChartOptions(props.data!))
            })
        }, { immediate: true })

        return () => (
            <>
                { props.data?.length ? (
                    <ChartLine
                        loading={props.loading}
                        option={chartOptions.value}
                        autoShowTip={props.autoShowTip}
                        onAxisPointerChange={event => props.onAxisPointerChange?.(event)}
                    />
                ) : (
                    <div>
                        { props.showTitle && <p style="margin-left: 0.6em;">{ props.title }</p> }
                        <GpmEmpty title={props.emptyTitle || '暂无数据'} description={props.emptyDes}>
                            { !!props.emptyLink && (
                                <GpmButton type="primary" onClick={() => router.push(props.emptyLink!)} size="mini">去测量</GpmButton>
                            ) }
                        </GpmEmpty>
                    </div>
                ) }
            </>
        )
    },
    { name: 'SelfManageChart', props: componentProps },
)
