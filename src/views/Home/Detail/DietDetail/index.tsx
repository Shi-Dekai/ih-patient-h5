import { GpmLoading } from '@src/components/UI'
import { router } from '@src/router'
import { showImagePreview } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { getPlanDetail } from '@src/views/Home/Detail/Plan/server.ts'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { dietTaskDetailsGet, nextMealSuggestionsGet } from '@src/views/Home/server.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import { syncDietPageTitle } from '../Diet/title.ts'
import { hasReviewFeedbackContent } from '../shared/utils/review.ts'
import DietRecordPanel from './components/DietRecordPanel.tsx'
import HealthGuidePanel from './components/HealthGuidePanel.tsx'
import NextMealRecommendCard from './components/NextMealRecommendCard.tsx'
import NutritionSummaryCard from './components/NutritionSummaryCard.tsx'
import { normalizeDietDetailData } from './utils'
import './styles.scss'

const [name, bem] = createNamespace('TaskDetailDietDetail')

const componentProps = {} as const

export const TaskDetailDietDetail = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        syncDietPageTitle(`${routeQuery.meal_label || ''}`)
        const loading = ref(true)
        const detail = ref<any>({})
        const summaryData = ref<any>({})
        const nextMealData = ref<any>({})
        const activeTab = ref<'guide' | 'record'>('guide')

        const pageData = computed(() => normalizeDietDetailData(detail.value, summaryData.value, nextMealData.value))
        const hasGuide = computed(() => !!pageData.value.guide.content?.trim())
        const showGuide = computed(() => hasGuide.value && !hasReviewFeedbackContent(detail.value?.review))
        const showSummaryTip = computed(() => pageData.value.summary.macros.every(item => !item.intake))
        const tabs = computed(() => [
            { key: 'guide' as const, label: '健康指导' },
            { key: 'record' as const, label: '打卡记录' },
        ])

        const detailGet = async () => {
            loading.value = true
            try {
                const instanceId = `${routeQuery.instance_id || ''}`
                const [{ data }, summaryRes, nextMealRes] = await Promise.all([
                    getPlanDetail({ instance_id: instanceId }),
                    dietTaskDetailsGet({ instance_id: instanceId }),
                    nextMealSuggestionsGet({ instance_id: instanceId }),
                ])
                if ([TASK_STATUS.PENDING, TASK_STATUS.TIMEOUT, TASK_STATUS.DOING].includes(Number(data?.task?.status))) {
                    router.replace({ name: 'TaskDetailDiet', query: routeQuery })
                    return
                }
                detail.value = data
                summaryData.value = summaryRes?.data || {}
                nextMealData.value = nextMealRes?.data || {}
                activeTab.value = 'guide'
            }
            finally {
                loading.value = false
            }
        }

        const handleOpenRecommendDetail = () => {
            router.push({
                name: 'TaskDetailDietRecommend',
            })
        }

        const handleRetake = () => {
            router.replace({
                name: 'TaskDetailDiet',
                query: {
                    ...routeQuery,
                    retake: '1',
                },
            })
        }

        const handlePreviewImage = (index: number) => {
            if (!pageData.value.record.images.length)
                return
            showImagePreview({
                images: pageData.value.record.images,
                startPosition: index,
            })
        }

        const handleSummaryTip = async () => {
            await showDialog({
                title: '提示',
                message: '您可能没有通过我们的食谱库添加打卡菜品，因此没有营养素数据哦',
            })
        }

        onMounted(detailGet)

        return () => (
            <div class={bem()}>
                {
                    loading.value
                        ? (
                                <div class={bem('loading')}>
                                    <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                </div>
                            )
                        : (
                                <>
                                    <div class={bem('inner')}>
                                        <NutritionSummaryCard bem={bem} summary={pageData.value.summary} showTip={showSummaryTip.value} onTipClick={handleSummaryTip} />

                                        <section class={bem('tabsCard')}>
                                            <div class={bem('tabs')}>
                                                {
                                                    tabs.value.map(tab => (
                                                        <button
                                                            key={tab.key}
                                                            class={bem('tabButton', { active: activeTab.value === tab.key })}
                                                            type="button"
                                                            onClick={() => (activeTab.value = tab.key)}
                                                        >
                                                            {tab.label}
                                                        </button>
                                                    ))
                                                }
                                            </div>

                                            <div class={bem('tabPanel')}>
                                                {
                                                    activeTab.value === 'guide'
                                                        ? (
                                                                <>
                                                                    {showGuide.value ? <HealthGuidePanel bem={bem} guide={pageData.value.guide} /> : null}
                                                                    <NextMealRecommendCard
                                                                        bem={bem}
                                                                        mealTime={pageData.value.mealTime}
                                                                        recommendFoods={pageData.value.recommendFoods}
                                                                        onOpenQuantityGuide={handleOpenRecommendDetail}
                                                                    />
                                                                </>
                                                            )
                                                        : (
                                                                <DietRecordPanel
                                                                    bem={bem}
                                                                    record={pageData.value.record}
                                                                    onPreviewImage={handlePreviewImage}
                                                                />
                                                            )
                                                }
                                            </div>
                                        </section>
                                    </div>

                                    <div class={bem('footer')}>
                                        <button class={bem('submitButton')} type="button" onClick={handleRetake}>重新打卡</button>
                                    </div>
                                </>
                            )
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default TaskDetailDietDetail
