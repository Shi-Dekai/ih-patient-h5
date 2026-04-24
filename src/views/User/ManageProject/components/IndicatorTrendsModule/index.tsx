import type { WeeklyReviewConfigItem } from '@src/views/User/ManageProject/server.ts'
import type { ExtractPublicPropTypes, PropType } from 'vue'
import { IndicatorTrendsChart } from '@src/components/IndicatorTrendsChart/index.tsx'
import { GpmEmpty } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { groupBy } from 'lodash-unified'
import { computed, defineComponent, ref, watch } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('ManageProjectIndicatorTrendsModule')
const weekReviewLineColors = ['#5A5BFF', '#FF9B2F', '#18C39C']

const componentProps = {
    title: String,
    items: Array as PropType<WeeklyReviewConfigItem[]>,
    requestParams: Object as PropType<Record<string, any>>,
    request: Function as PropType<(params: Record<string, any>) => Promise<any>>,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>
type TabItem = WeeklyReviewConfigItem | WeeklyReviewConfigItem[]

const getTabKey = (item: TabItem) => Array.isArray(item) ? item[0]?.group || item[0]?.field_code || '' : item.group || item.field_code
const getTabLabel = (item: TabItem) => Array.isArray(item) ? item[0]?.group || item[0]?.field_name || '' : item.group || item.field_name
const getTabNames = (item: TabItem) => Array.isArray(item) ? item.map(v => v.field_name) : item.field_name
const getTabTypes = (item: TabItem) => Array.isArray(item) ? item.map(v => v.field_code) : item.field_code
const getUnit = (item?: WeeklyReviewConfigItem) => item?.unit || item?.target_unit_cn || ''

export const IndicatorTrendsModule = defineComponent(
    (props: ComponentProps) => {
        const tabs = computed<TabItem[]>(() => {
            const source = props.items || []
            const groups = groupBy(source.map(item => ({ ...item, group: item.group || item.field_code })), 'group')
            return Object.keys(groups).map((key) => {
                const current = groups[key]
                return current.length === 1 ? current[0] : current
            })
        })

        const defaultTabKey = computed(() => {
            const defaultItem = (props.items || []).find(item =>
                item.is_default === true || item.is_default === 1 || item.is_default === '1',
            )
            if (defaultItem)
                return defaultItem.group || defaultItem.field_code
            return getTabKey(tabs.value[0])
        })

        const currentTab = ref('')

        watch(
            defaultTabKey,
            (value) => {
                currentTab.value = value || ''
            },
            { immediate: true },
        )

        const currentItem = computed<TabItem | undefined>(() =>
            tabs.value.find(item => getTabKey(item) === currentTab.value) || tabs.value[0],
        )

        const currentSeries = computed(() => {
            if (!currentItem.value)
                return [] as WeeklyReviewConfigItem[]
            return Array.isArray(currentItem.value) ? currentItem.value : [currentItem.value]
        })

        return () => (
            <div class={bem()}>
                {props.title && <div class={bem('title')}>{props.title}</div>}
                {
                    tabs.value.length
                        ? (
                                <>
                                    {
                                        tabs.value.length > 1 && (
                                            <div class={bem('tabs')}>
                                                {tabs.value.map((item) => {
                                                    const tabKey = getTabKey(item)
                                                    return (
                                                        <button
                                                            key={tabKey}
                                                            type="button"
                                                            class={[bem('tab'), { active: currentTab.value === tabKey }]}
                                                            onClick={() => {
                                                                currentTab.value = tabKey
                                                            }}
                                                        >
                                                            {getTabLabel(item)}
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                        )
                                    }
                                    <div class={bem('chartCard')}>
                                        <div class={bem('chartHeader')}>
                                            <div>
                                                <div class={bem('chartName')}>
                                                    {getTabLabel(currentItem.value!)}
                                                </div>
                                                {getUnit(currentSeries.value[0]) && <div class={bem('chartUnit')}>{getUnit(currentSeries.value[0])}</div>}
                                            </div>
                                            {
                                                currentSeries.value.length > 1 && (
                                                    <div class={bem('legend')}>
                                                        {currentSeries.value.map((item, index) => (
                                                            <div class={bem('legendItem')} key={item.field_code}>
                                                                <span class={bem('legendDot')} style={{ backgroundColor: weekReviewLineColors[index] || weekReviewLineColors[0] }} />
                                                                <span>{item.field_name}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )
                                            }
                                        </div>
                                        <div class={bem('chart')}>
                                            <IndicatorTrendsChart
                                                group={getTabLabel(currentItem.value!)}
                                                name={getTabNames(currentItem.value!)}
                                                type={getTabTypes(currentItem.value!)}
                                                request={props.request}
                                                requestParams={props.requestParams}
                                                hideLegend={currentSeries.value.length > 1}
                                                lineColors={weekReviewLineColors}
                                                dateFormat="MM.DD"
                                            />
                                        </div>
                                    </div>
                                </>
                            )
                        : (
                                <div class={bem('empty')}>
                                    <GpmEmpty title="暂无指标配置" description="当前周点评暂无可展示的趋势信息" />
                                </div>
                            )
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default IndicatorTrendsModule
