import type { TaskInfoGistItem, WeeklyReviewConfigGroup } from '@src/views/User/ManageProject/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmEmpty, GpmLoading } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { TASK_TYPE } from '@src/utils/dict.ts'
import { IndicatorTrendsModule } from '@src/views/User/ManageProject/components/IndicatorTrendsModule'
import { getWeeklyReviewConfig, getWeeklyReviewContent } from '@src/views/User/ManageProject/server.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('ManageProjectWeekReviewDetail')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const parseQueryData = <T,>(value: unknown): T | null => {
    if (typeof value !== 'string')
        return null

    try {
        return JSON.parse(value) as T
    }
    catch {
        return null
    }
}

const readContent = (payload: any) => payload?.content || payload?.data?.content || ''
const readConfig = (payload: any) => payload?.config || payload?.data?.config || []

export const ManageProjectWeekReviewDetail = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const storeUser = useStoreUser()
        const loading = ref(false)
        const content = ref('')
        const config = ref<WeeklyReviewConfigGroup[]>([])

        const taskInfo = computed<Partial<TaskInfoGistItem>>(() =>
            parseQueryData<TaskInfoGistItem>(route.query.data) || {},
        )

        const requestParams = computed(() => ({
            ...taskInfo.value,
            task_type: TASK_TYPE.WEEK,
        }))

        const sourceName = computed(() => {
            if (typeof route.query.source_name === 'string' && route.query.source_name)
                return route.query.source_name
            return storeUser.manageInfo.manager_name || '-'
        })

        const paragraphList = computed(() =>
            content.value
                .split(/\n+/)
                .map(item => item.trim())
                .filter(Boolean),
        )

        const hasContent = computed(() => !!paragraphList.value.length)
        const hasConfig = computed(() => !!config.value.length)
        const hasData = computed(() => hasContent.value || hasConfig.value)

        const init = async () => {
            if (!taskInfo.value?.link_id && !taskInfo.value?.id)
                return

            loading.value = true
            try {
                const [contentRes, configRes] = await Promise.all([
                    getWeeklyReviewContent(requestParams.value),
                    getWeeklyReviewConfig(requestParams.value),
                ])
                content.value = readContent(contentRes.data)
                config.value = readConfig(configRes.data)
            }
            finally {
                loading.value = false
            }
        }

        onMounted(() => {
            init()
        })

        return () => (
            <div class={bem()}>
                <div class={bem('hero')}>
                    <div class={bem('heroTitle')}>{taskInfo.value.task_desc || '周点评详情'}</div>
                    <div class={bem('heroSource')}>
                        来源方案：
                        {sourceName.value}
                    </div>
                </div>

                <div class={bem('body')}>
                    {
                        loading.value
                            ? (
                                    <div class={bem('state')}>
                                        <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                    </div>
                                )
                            : hasData.value
                                ? (
                                        <>
                                            <section class={bem('section')}>
                                                <div class={bem('sectionTitle')}>本周点评</div>
                                                {
                                                    hasContent.value
                                                        ? (
                                                                <div class={bem('content')}>
                                                                    {paragraphList.value.map((item, index) => (
                                                                        <p class={bem('paragraph')} key={`${index}-${item}`}>
                                                                            {item}
                                                                        </p>
                                                                    ))}
                                                                </div>
                                                            )
                                                        : <GpmEmpty title="暂无周点评" description="当前暂未生成本周点评内容" />
                                                }
                                            </section>

                                            {
                                                config.value.map(section => (
                                                    <section class={bem('section')} key={section.group_name}>
                                                        <IndicatorTrendsModule
                                                            title={section.group_name}
                                                            items={section.items}
                                                            requestParams={{
                                                                ...requestParams.value,
                                                                limit: 7,
                                                            }}
                                                        />
                                                    </section>
                                                ))
                                            }
                                        </>
                                    )
                                : (
                                        <div class={bem('state')}>
                                            <GpmEmpty title="暂无周点评" description="当前周点评暂无可展示内容" />
                                        </div>
                                    )
                    }
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default ManageProjectWeekReviewDetail
