import quantity01 from '@src/assets/task/quantity_01.png'
import quantity02 from '@src/assets/task/quantity_02.png'
import quantity03 from '@src/assets/task/quantity_03.png'
import quantity04 from '@src/assets/task/quantity_04.png'
import { GpmLoading } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { getPlanDetail } from '@src/views/Home/Detail/Plan/server.ts'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import { normalizeMealTime, normalizeRecommendFoods, recommendFoodIconMap } from '../Diet/recommend'
import './styles.scss'

const [name, bem] = createNamespace('TaskDetailDietRecommend')

const componentProps = {} as const

const quantityGuideList = [
    { image: quantity01, text: '一拳大小的主食大约为100g' },
    { image: quantity02, text: '一掌大小的肉熟重大约100g' },
    { image: quantity03, text: '一捧大小的绿叶蔬菜大约100g' },
    { image: quantity04, text: '一汤匙的烹饪用油大约为10g' },
]

export const TaskDetailDietRecommend = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        const instanceId = `${routeQuery.instance_id || ''}`.trim()
        const hasInstanceId = computed(() => !!instanceId)
        const loading = ref(hasInstanceId.value)
        const detail = ref<any>({})

        const runtimeParams = computed(() => detail.value?.instance?.runtime_params || {})
        const recommendFoods = computed(() => normalizeRecommendFoods(runtimeParams.value))
        const mealTime = computed(() => normalizeMealTime(runtimeParams.value))

        const detailGet = async () => {
            if (!hasInstanceId.value) {
                loading.value = false
                return
            }
            loading.value = true
            try {
                const { data } = await getPlanDetail({ instance_id: instanceId })
                if (![TASK_STATUS.PENDING, TASK_STATUS.TIMEOUT, TASK_STATUS.DOING].includes(Number(data?.task?.status))) {
                    router.replace({ name: 'TaskDetailPlan', query: routeQuery })
                    return
                }
                detail.value = data
            }
            finally {
                loading.value = false
            }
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
                                <div class={bem('inner')}>
                                    {
                                        hasInstanceId.value
                                            ? (
                                                    <>
                                                        <section class={bem('timeCard')}>
                                                            <span class={bem('timeLabel')}>建议就餐时间：</span>
                                                            <span class={bem('timeValue')}>{mealTime.value}</span>
                                                        </section>

                                                        <section class={bem('recommendCard')}>
                                                            {
                                                                recommendFoods.value.map((item, index) => (
                                                                    <div class={bem('recommendItem')} key={`${item.category}-${index}`}>
                                                                        <div class={bem('recommendHead')}>
                                                                            <img class={bem('recommendIcon')} src={recommendFoodIconMap[item.category] || recommendFoodIconMap['主食类']} alt={item.category} />
                                                                            <span class={bem('recommendTitle')}>{item.category}</span>
                                                                        </div>
                                                                        <p class={bem('recommendText')}>{item.content}</p>
                                                                    </div>
                                                                ))
                                                            }
                                                        </section>
                                                    </>
                                                )
                                            : null
                                    }

                                    <section class={bem('quantityCard')}>
                                        <div class={bem('quantityHeader')}>分量示意</div>
                                        <div class={bem('quantityBody')}>
                                            {
                                                quantityGuideList.map(item => (
                                                    <div class={bem('quantityItem')} key={item.text}>
                                                        <img class={bem('quantityImage')} src={item.image} alt={item.text} />
                                                        <p class={bem('quantityText')}>{item.text}</p>
                                                    </div>
                                                ))
                                            }
                                        </div>
                                    </section>
                                </div>
                            )
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default TaskDetailDietRecommend
