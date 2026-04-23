import { GpmLoading } from '@src/components/UI'
import { router } from '@src/router'
import { showImagePreview } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { showToast } from '@src/utils/toast.ts'
import { getPlanDetail } from '@src/views/Home/Detail/Plan/server.ts'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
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
        const loading = ref(true)
        const detail = ref<any>({})
        const activeTab = ref<'guide' | 'record'>('guide')

        const pageData = computed(() => normalizeDietDetailData(detail.value))

        const detailGet = async () => {
            loading.value = true
            try {
                const { data } = await getPlanDetail({ instance_id: `${routeQuery.instance_id || ''}` })
                if ([TASK_STATUS.PENDING, TASK_STATUS.TIMEOUT, TASK_STATUS.DOING].includes(Number(data?.task?.status))) {
                    router.replace({ name: 'TaskDetailDiet', query: routeQuery })
                    return
                }
                detail.value = data
                activeTab.value = data?.review?.review_content ? 'guide' : 'record'
            }
            finally {
                loading.value = false
            }
        }

        const handleOpenRecommendDetail = () => {
            router.push({
                name: 'TaskDetailDietRecommend',
                query: routeQuery,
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

        const handleSummaryTip = () => {
            showToast({ message: '摄入量以营养分析结果为准' })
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
                                        <NutritionSummaryCard bem={bem} summary={pageData.value.summary} onTipClick={handleSummaryTip} />

                                        <section class={bem('tabsCard')}>
                                            <div class={bem('tabs')}>
                                                <button
                                                    class={bem('tabButton', { active: activeTab.value === 'guide' })}
                                                    type="button"
                                                    onClick={() => (activeTab.value = 'guide')}
                                                >
                                                    健康指导
                                                </button>
                                                <button
                                                    class={bem('tabButton', { active: activeTab.value === 'record' })}
                                                    type="button"
                                                    onClick={() => (activeTab.value = 'record')}
                                                >
                                                    打卡记录
                                                </button>
                                            </div>

                                            <div class={bem('tabPanel')}>
                                                {
                                                    activeTab.value === 'guide'
                                                        ? (
                                                                <>
                                                                    <HealthGuidePanel bem={bem} guide={pageData.value.guide} />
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
