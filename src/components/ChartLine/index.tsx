import type { ECOption } from '@src/utils/echarts'
import type { PropType } from 'vue'
import echarts from '@src/utils/echarts'
import { defineComponent, markRaw, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

export const ChartLine = defineComponent({
    props: {
        option: Object as PropType<ECOption>,
        autoShowTip: Boolean,
        loading: Boolean,
    },
    emits: ['axisPointerChange'],
    setup(props, context) {
        const getBaseOptions = (axisPointerColor?: string) => {
            return {
                tooltip: {
                    trigger: 'axis',
                    axisPointer: {
                        type: 'line',
                        lineStyle: {
                            color: {
                                type: 'linear',
                                x: 0,
                                y: 0,
                                x2: 0,
                                y2: 1,
                                colorStops: [
                                    { offset: 0, color: '#fff' },
                                    { offset: 0.5, color: axisPointerColor || '#1de1bc' },
                                    { offset: 1, color: '#fff' },
                                ],
                                global: false,
                            },
                            type: 'solid',
                        },
                    },
                    formatter: (params: any) => {
                        let str = `${params[0].axisValueLabel || ''}<br/>`
                        // @ts-expect-error any
                        params.map((item) => {
                            context.emit('axisPointerChange', item)
                            str += `${item.marker}${item.seriesName}: ${item.value}<br/>`
                        })
                        return str
                    },
                },
                grid: {
                    left: '6%',
                    right: '12%',
                    top: '5%',
                    bottom: '28%',
                    containLabel: false,
                },
                legend: {
                    selectedMode: false,
                    itemHeight: 6,
                    left: 'center',
                    x: '30%',
                    y: '90%',
                    fontSize: '3.2vw',
                },
                xAxis: {
                    type: 'category',
                    axisLabel: {
                        fontSize: '2.66667vw',
                        color: '#999',
                        margin: '14',
                    },
                    splitLine: { show: false },
                    axisLine: {
                        show: false, // 不显示坐标轴线
                        lineStyle: {
                            color: '#999', // 更改坐标轴颜色
                        },
                    },
                    axisTick: {
                        show: false,
                    },
                },
                yAxis: {
                    axisTick: {
                        show: false,
                    },
                    position: 'left',
                    type: 'value',
                    splitLine: {
                        // 网格线
                        lineStyle: {
                            type: 'dashed', // 设置网格线类型 dotted：虚线   solid:实线
                        },
                        show: true, // 隐藏或显示
                    },
                    axisLine: {
                        // y轴
                        show: false,
                    },
                    axisLabel: {
                        fontSize: '2.66667vw',
                        color: '#999',
                        margin: '14',
                    },
                },
            }
        }

        const myChart = ref()
        const eChart = ref()

        /**
         * methods
         */
        const getChart = () => {
            myChart.value = markRaw(echarts.init(eChart.value))
            myChart.value.setOption(getBaseOptions(props.option?.series?.slice(-1)[0]?.itemStyle?.color), true)
            if (props.option?.series?.length) {
                myChart.value.setOption(props.option)
            }
        }
        const resizeChart = () => {
            myChart.value.resize()
        }

        watch(
            () => props.option,
            () => {
                if (!(myChart.value && props.option?.series?.length)) return
                // @ts-expect-error any
                myChart.value.setOption(getBaseOptions(props.option?.series?.slice(-1)[0]?.itemStyle?.color), true)
                myChart.value.setOption(props.option)
                nextTick().then(() => resizeChart())
                if (props.autoShowTip) {
                    myChart.value.dispatchAction({
                        type: 'showTip',
                        // @ts-expect-error any
                        seriesIndex: props.option.series.length - 1, // 第几条series
                        // @ts-expect-error any
                        dataIndex: props.option.series.slice(-1)[0].data.length - 1, // 第几个tooltip
                    })
                }
            },
            {
                deep: true,
                immediate: true,
            },
        )
        watch(
            () => props.loading,
            (value) => {
                if (myChart.value) {
                    if (value) {
                        myChart.value.showLoading()
                    } else {
                        myChart.value.hideLoading()
                    }
                }
            },
        )

        onMounted(() => {
            getChart()
            window.addEventListener('resize', resizeChart) // 窗口大小发生变化的时候重置
        })

        onBeforeUnmount(() => {
            window.removeEventListener('resize', resizeChart)
        })

        return () => <div style={{ width: '100%', height: '200px', overflow: 'hidden' }} ref={eChart} />
    },
})
