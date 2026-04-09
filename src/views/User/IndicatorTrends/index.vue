<script setup lang="ts">
import type { ECOption } from '@src/utils/echarts'
import type { IndicatorMonitorItem, IndicatorTrendItem } from './server'
import { ChartLine } from '@src/components/ChartLine'
import {
    GpmDatePicker,
    GpmEmpty,
    GpmIcon,
    GpmLoading,
    GpmPickerGroup,
    GpmPopup,
    GpmTab,
    GpmTabs,
} from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { dayjs } from '@src/utils/time.ts'
import { computed, onMounted, ref, watch } from 'vue'
import { getIndicatorMonitorList, getIndicatorTrendItems } from './server'

defineOptions({
    name: 'IndicatorDetail',
})

const [, bem] = createNamespace('IndicatorDetail')

const createPickerValue = (date: dayjs.ConfigType): [number, number, number] => {
    const current = dayjs(date)
    return [current.year(), current.month() + 1, current.date()]
}
const formatPickerValue = (value?: number[]) =>
    Array.isArray(value) && value.length === 3
        ? `${value[0]}-${String(value[1]).padStart(2, '0')}-${String(value[2]).padStart(2, '0')}`
        : ''
const createQuickRange = (days: number): [string, string] => {
    const end = dayjs()
    const start = end.subtract(days - 1, 'day')
    return [start.format('YYYY-MM-DD'), end.format('YYYY-MM-DD')]
}

const quickRanges = [
    { label: '7天', value: '7', days: 7 },
    { label: '近30天', value: '30', days: 30 },
    { label: '近90天', value: '90', days: 90 },
] as const

const pageLoading = ref(false)
const chartsLoading = ref(false)
const customPopupVisible = ref(false)
const tabsOffsetTop = 62
const activeRangeType = ref<typeof quickRanges[number]['value'] | 'custom'>('7')
const pickerState = ref({
    startDate: createPickerValue(dayjs().subtract(6, 'day')),
    endDate: createPickerValue(dayjs()),
})
const groupedIndicators = ref<Array<{ group_name: string, list: IndicatorMonitorItem[] }>>([])
const activeGroup = ref('')
const chartDataMap = ref<Record<string, IndicatorTrendItem[]>>({})
let requestSequence = 0

const currentDateRange = computed<[string, string]>(() => {
    if (activeRangeType.value === 'custom') {
        return [
            formatPickerValue(pickerState.value.startDate),
            formatPickerValue(pickerState.value.endDate),
        ]
    }

    const currentRange = quickRanges.find(item => item.value === activeRangeType.value) || quickRanges[0]
    return createQuickRange(currentRange.days)
})

const dateRangeText = computed(() => currentDateRange.value.filter(Boolean).join(' - '))
const endMinDate = computed(() => {
    const [year, month, date] = pickerState.value.startDate
    return new Date(year, month - 1, date)
})
const currentIndicators = computed(() =>
    groupedIndicators.value.find(item => item.group_name === activeGroup.value)?.list || [],
)

const buildChartOptions = (indicator: IndicatorMonitorItem, list: IndicatorTrendItem[]): ECOption => {
    const xData = list.map(item => dayjs(item.date).format('MM-DD'))
    const seriesData = list.map((item) => {
        const value = Number(item.value)
        return Number.isNaN(value) ? null : value
    })
    const unit = indicator.options?.unit || ''
    const markLineData = indicator.options?.reference_line?.map(item => ({
        name: item.title,
        yAxis: item.value,
        label: {
            formatter: `${item.title} ${item.value}${unit}`,
        },
    })) || []

    return {
        grid: {
            left: '12%',
            right: '8%',
            top: '14%',
            bottom: '22%',
        },
        tooltip: {
            valueFormatter: value => value == null ? '--' : `${value}${unit}`,
        },
        xAxis: {
            data: xData,
        },
        yAxis: {
            position: 'left',
        },
        series: [
            {
                name: indicator.title,
                type: 'line',
                smooth: true,
                symbol: 'circle',
                symbolSize: 6,
                itemStyle: {
                    color: '#18c39c',
                },
                lineStyle: {
                    color: '#18c39c',
                    width: 2,
                },
                areaStyle: {
                    color: 'rgba(24, 195, 156, 0.12)',
                },
                data: seriesData,
                markLine: markLineData.length
                    ? {
                            silent: true,
                            symbol: 'none',
                            lineStyle: {
                                color: '#ff8a34',
                                type: 'dashed',
                            },
                            label: {
                                color: '#ff8a34',
                                fontSize: 10,
                            },
                            data: markLineData,
                        }
                    : undefined,
            },
        ],
    }
}

const setQuickRange = (value: typeof quickRanges[number]['value']) => {
    activeRangeType.value = value
}

const handleConfirmCustomRange = () => {
    const start = dayjs(formatPickerValue(pickerState.value.startDate))
    const end = dayjs(formatPickerValue(pickerState.value.endDate))

    if (end.isBefore(start)) {
        pickerState.value.endDate = [...pickerState.value.startDate]
    }

    activeRangeType.value = 'custom'
    customPopupVisible.value = false
}

const getIndicatorList = async () => {
    pageLoading.value = true
    try {
        const { data } = await getIndicatorMonitorList()

        const groups = (data.items || []).reduce<Array<{ group_name: string, list: IndicatorMonitorItem[] }>>((result, item) => {
            const groupName = item.group_name || '未分组'
            const target = result.find(group => group.group_name === groupName)
            if (target) {
                target.list.push(item)
            }
            else {
                result.push({
                    group_name: groupName,
                    list: [item],
                })
            }
            return result
        }, [])

        groupedIndicators.value = groups
        if (!groups.some(item => item.group_name === activeGroup.value)) {
            activeGroup.value = groups[0]?.group_name || ''
        }
    }
    finally {
        pageLoading.value = false
    }
}

const getCurrentGroupCharts = async () => {
    if (!activeGroup.value || !currentIndicators.value.length) {
        chartDataMap.value = {}
        return
    }

    const currentSequence = ++requestSequence
    chartsLoading.value = true

    try {
        const entries = await Promise.all(
            currentIndicators.value.map(async (item) => {
                const { data } = await getIndicatorTrendItems({
                    metric_id: item.metric_id,
                    date_range: currentDateRange.value,
                })

                return [item.metric_id, data.items || []] as const
            }),
        )

        if (currentSequence !== requestSequence)
            return

        chartDataMap.value = Object.fromEntries(entries)
    }
    finally {
        if (currentSequence === requestSequence)
            chartsLoading.value = false
    }
}

watch(
    () => [activeGroup.value, currentDateRange.value[0], currentDateRange.value[1]],
    () => {
        getCurrentGroupCharts()
    },
)

onMounted(() => {
    getIndicatorList()
})
</script>

<template>
    <div :class="bem()">
        <div :class="bem('toolbar')">
            <div :class="bem('rangeList')">
                <button
                    v-for="item in quickRanges"
                    :key="item.value"
                    type="button"
                    :class="[bem('rangeButton'), { active: activeRangeType === item.value }]"
                    @click="setQuickRange(item.value)"
                >
                    {{ item.label }}
                </button>
                <button
                    type="button"
                    :class="[bem('rangeButton'), { active: activeRangeType === 'custom' }]"
                    @click="customPopupVisible = true"
                >
                    自定义
                    <GpmIcon name="arrow-down" class="g-ml-4px" size="12" />
                </button>
            </div>
            <div :class="bem('dateText')">
                {{ dateRangeText }}
            </div>
        </div>

        <div v-if="pageLoading" :class="bem('loading')">
            <GpmLoading size="24" vertical>
                加载中...
            </GpmLoading>
        </div>

        <div v-else-if="!groupedIndicators.length" :class="bem('emptyState')">
            <GpmEmpty title="暂无指标详情" description="当前暂无可展示的指标趋势" />
        </div>

        <GpmTabs v-else v-model:active="activeGroup" :class="bem('tabs')" animated swipeable sticky :offset-top="tabsOffsetTop">
            <GpmTab
                v-for="group in groupedIndicators"
                :key="group.group_name"
                :title="group.group_name"
                :name="group.group_name"
            >
                <div :class="bem('panel')">
                    <div v-if="chartsLoading" :class="bem('loading')">
                        <GpmLoading size="24" vertical>
                            自定义??...
                        </GpmLoading>
                    </div>
                    <template v-else>
                        <div
                            v-for="indicator in group.list"
                            :key="indicator.metric_id"
                            :class="bem('card')"
                        >
                            <div :class="bem('cardHeader')">
                                <div :class="bem('cardTitle')">
                                    {{ indicator.title }}
                                </div>
                                <div v-if="indicator.options?.unit" :class="bem('cardUnit')">
                                    {{ indicator.options.unit }}
                                </div>
                            </div>
                            <div v-if="chartDataMap[indicator.metric_id]?.length" :class="bem('chart')">
                                <ChartLine :option="buildChartOptions(indicator, chartDataMap[indicator.metric_id])" />
                            </div>
                            <div v-else :class="bem('cardEmpty')">
                                <GpmEmpty title="暂无数据" description="当前筛选范围内暂无指标记录" />
                            </div>
                        </div>
                    </template>
                </div>
            </GpmTab>
        </GpmTabs>

        <GpmPopup v-model:show="customPopupVisible" position="bottom">
            <GpmPickerGroup
                title="选择时间范围"
                :tabs="['开始时间', '结束时间']"
                next-step-text="下一步"
                @confirm="handleConfirmCustomRange"
                @cancel="customPopupVisible = false"
            >
                <GpmDatePicker v-model="pickerState.startDate" />
                <GpmDatePicker v-model="pickerState.endDate" :min-date="endMinDate" />
            </GpmPickerGroup>
        </GpmPopup>
    </div>
</template>

<style lang="scss">
.indicatorDetail {
    min-height: 100vh;
    background: linear-gradient(180deg, #f4fbf8 0%, #f6f6f6 120px);

    &__toolbar {
        position: sticky;
        top: 0;
        z-index: 3;
        padding: 12px 16px 10px;
        background: linear-gradient(180deg, rgba(244, 251, 248, 0.96) 0%, rgba(246, 246, 246, 0.96) 100%);
        backdrop-filter: blur(8px);
    }

    &__rangeList {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }

    &__rangeButton {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 32px;
        padding: 0 14px;
        border: 1px solid #d9e3df;
        border-radius: 16px;
        background: #fff;
        color: #666;
        font-size: 12px;
        line-height: 1;

        &.active {
            border-color: $colorMaster;
            background: rgba(29, 225, 188, 0.12);
            color: $colorMaster;
            font-weight: 600;
        }
    }

    &__dateText {
        margin-top: 10px;
        color: #999;
        font-size: 12px;
        line-height: 18px;
    }

    &__tabs {
        min-height: calc(100vh - 72px);

        .van-tabs__wrap {
            padding: 0 8px;
            background: transparent;
        }

        .van-tabs__nav {
            background: transparent;
        }

        .van-tab {
            color: #666;
            font-weight: 500;
        }

        .van-tab--active {
            color: #222;
            font-weight: 600;
        }
    }

    &__panel {
        padding: 12px 16px 20px;
    }

    &__card {
        padding: 16px 16px 8px;
        background: #fff;
        border-radius: 14px;
        box-shadow: $boxShadow;

        &:not(:last-child) {
            margin-bottom: 12px;
        }
    }

    &__cardHeader {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8px;
        gap: 8px;
    }

    &__cardTitle {
        color: #333;
        font-size: 16px;
        font-weight: 600;
        line-height: 22px;
    }

    &__cardUnit {
        flex-shrink: 0;
        padding: 2px 8px;
        border-radius: 10px;
        background: #f1faf7;
        color: $colorMaster;
        font-size: 12px;
    }

    &__chart {
        margin-top: 4px;
    }

    &__loading,
    &__emptyState,
    &__cardEmpty {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 240px;
    }
}
</style>
