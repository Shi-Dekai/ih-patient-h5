import type { LifeHabit } from '@src/views/HealthProfile/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { BasicInfoCard } from '@src/views/HealthProfile/components/BasicInfoCard'
import { BubbleTips } from '@src/views/HealthProfile/components/BubbleTips'
import { CustomCard } from '@src/views/HealthProfile/components/CustomCard'
import { getLifeHabit } from '@src/views/HealthProfile/server.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const componentProps = {
    typeIndex: {
        type: Number,
        required: true,
    },
    onUpdateCompared: {
        type: Function,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const compared = ref(false)
        const lifeHabit = ref<Partial<LifeHabit>>({})

        const info = computed(() => {
            const { smoking, drinking, running, salt, oil } = lifeHabit.value
            if (smoking) {
                return [
                    { label: '日吸烟量', icon: 'healthyProfile/smk', currentValue: smoking?.current, lastValue: smoking?.last, unit: '支' },
                    { label: '日饮酒量', icon: 'healthyProfile/drnk', currentValue: drinking?.current, lastValue: drinking?.last, unit: '两' },
                    { label: '运动', icon: 'healthyProfile/exrc_frq', currentValue: running?.current, lastValue: running?.last, unit: '分钟/次', hideComparedIcon: true },
                    { label: '食盐摄入', icon: 'healthyProfile/intk_slt', currentValue: salt?.current, lastValue: salt?.last },
                    { label: '食用油摄入', icon: 'healthyProfile/intk_oil', currentValue: oil?.current, lastValue: oil?.last },
                ]
            } else {
                return []
            }
        })

        const lifeHabitGet = async () => {
            showLoadingToast()
            const { data } = await getLifeHabit()
            closeToast()
            lifeHabit.value = data
        }

        onMounted(() => {
            lifeHabitGet()
        })

        return () => (
            <section class="healthProfileLifeHabit">
                <BubbleTips typeIndex={props.typeIndex} text="是对你健康生活的记录，保持健康生活、保持良好心态，对你的健康将很有帮助。" />
                <CustomCard
                    title="生活习惯"
                    compared={compared.value}
                    onUpdateCompared={(val) => {
                        compared.value = val
                        props.onUpdateCompared?.(val) }}
                >
                    <BasicInfoCard compared={compared.value} info={info.value} />
                    <p class="updateTime">
                        更新时间:
                        {lifeHabit.value.uptime || '--'}
                    </p>
                </CustomCard>
            </section>
        )
    },
    { name: 'LifeHabit', props: componentProps },
)
