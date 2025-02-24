import type { ExtractPublicPropTypes, PropType } from 'vue'
import { GpmSkeleton } from '@src/components/UI'
import { router } from '@src/router'
import { formatTime } from '@src/utils/time.ts'
import { getSelfManageChart } from '@src/views/HealthProfile/server.ts'
import { getRiseOrFallType } from '@src/views/HealthProfile/utils.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const componentProps = {
    type: {
        type: String as PropType<'bld_prs' | 'fbg' | 'weight'>,
        required: true,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const healthyDetail = ref({
            bld_prs: {
                loading: false,
                title: '血压',
                routeTabName: 'bloodPressure',
                number: '',
                type: '',
                unit: '',
                tag: '',
                date: '',
                icon: 'bloodPressure',
            },
            fbg: {
                loading: false,
                title: '血糖',
                routeTabName: 'bloodSugar',
                number: '',
                type: '',
                unit: '',
                tag: '',
                date: '',
                icon: 'bloodSugar',
            },
            weight: {
                loading: false,
                title: '体重',
                routeTabName: 'bodyWeight',
                number: '',
                type: '',
                unit: '',
                tag: '',
                date: '',
                icon: 'weight',
            },
        })

        const item = computed(() => healthyDetail.value[props.type])

        const getHealthyDetail = async () => {
            healthyDetail.value[props.type].loading = true
            const { data } = await getSelfManageChart({ type: props.type, size: 1 })
            const itemData = [...(data?.[0] || [])]?.reverse()?.[0] || {}
            healthyDetail.value[props.type].loading = false
            healthyDetail.value[props.type].number = data.length > 1 ? data?.map(v => v.reverse()?.[0].value).join('/') : itemData.value
            healthyDetail.value[props.type].type = getRiseOrFallType(itemData.value_type)
            healthyDetail.value[props.type].tag = itemData.tag
            healthyDetail.value[props.type].date = typeof itemData.date === 'number' ? formatTime({ time: itemData.date, format: 'YYYY-MM-DD HH:mm:ss' }) as string : itemData.date
        }

        onMounted(() => {
            getHealthyDetail()
        })

        return () => (
            <div class="healthyDetailItem" onClick={() => router.push({ name: 'ScenesDefend', query: { tab: item.value.routeTabName } })}>
                <div class="healthyDetailItem-title">
                    <IconCustom icon={`healthyProfile-${item.value.icon}`} />
                    <em>{item.value.title}</em>
                    {item.value.tag && <span>{item.value.tag}</span>}
                </div>
                {item.value.loading ? (
                    <div class="healthyDetailItem-loading">
                        <GpmSkeleton row={2} loading={item.value.loading} />
                    </div>
                ) : (
                    <div style="flex-shrink: 0;">
                        {item.value.number ? (
                            <div class="healthyDetailItem-valueWrapper">
                                <div class="healthyDetailItem-value">
                                    {item.value.type && <IconCustom icon={item.value.type} />}
                                    <b>{item.value.number}</b>
                                    <span>{item.value.unit}</span>
                                </div>
                                <p>{item.value.date}</p>
                            </div>
                        ) : (
                            <p class="healthyDetailItem-empty">暂无数据</p>
                        )}
                    </div>
                )}
            </div>
        )
    },
    { name: 'HealthyDetailItem', props: componentProps },
)
