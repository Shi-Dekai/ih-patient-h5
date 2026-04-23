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
    { image: quantity01, text: '\u4E00\u62F3\u5927\u5C0F\u7684\u4E3B\u98DF\u5927\u7EA6\u4E3A100g' },
    { image: quantity02, text: '\u4E00\u638C\u5927\u5C0F\u7684\u8089\u719F\u91CD\u5927\u7EA6\u0031\u0030\u0030\u0067' },
    { image: quantity03, text: '\u4E00\u6367\u5927\u5C0F\u7684\u7EFF\u53F6\u852C\u83DC\u5927\u7EA6\u0031\u0030\u0030\u0067' },
    { image: quantity04, text: '\u4E00\u6C64\u5319\u7684\u70F9\u996A\u7528\u6CB9\u5927\u7EA6\u4E3A\u0031\u0030\u0067' },
]

export const TaskDetailDietRecommend = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        const loading = ref(true)
        const detail = ref<any>({})

        const runtimeParams = computed(() => detail.value?.instance?.runtime_params || {})
        const recommendFoods = computed(() => normalizeRecommendFoods(runtimeParams.value))
        const mealTime = computed(() => normalizeMealTime(runtimeParams.value))

        const detailGet = async () => {
            loading.value = true
            try {
                const { data } = await getPlanDetail({ instance_id: `${routeQuery.instance_id || ''}` })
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
                                    <GpmLoading size="24px" vertical>{'\u52A0\u8F7D\u4E2D...'}</GpmLoading>
                                </div>
                            )
                        : (
                                <div class={bem('inner')}>
                                    <section class={bem('timeCard')}>
                                        <span class={bem('timeLabel')}>{'\u5EFA\u8BAE\u5C31\u9910\u65F6\u95F4\uFF1A'}</span>
                                        <span class={bem('timeValue')}>{mealTime.value}</span>
                                    </section>

                                    <section class={bem('recommendCard')}>
                                        {
                                            recommendFoods.value.map((item, index) => (
                                                <div class={bem('recommendItem')} key={`${item.category}-${index}`}>
                                                    <div class={bem('recommendHead')}>
                                                        <img class={bem('recommendIcon')} src={recommendFoodIconMap[item.category] || recommendFoodIconMap['\u4E3B\u98DF\u7C7B']} alt={item.category} />
                                                        <span class={bem('recommendTitle')}>{item.category}</span>
                                                    </div>
                                                    <p class={bem('recommendText')}>{item.content}</p>
                                                </div>
                                            ))
                                        }
                                    </section>

                                    <section class={bem('quantityCard')}>
                                        <div class={bem('quantityHeader')}>{'\u4EFD\u91CF\u793A\u610F'}</div>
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
