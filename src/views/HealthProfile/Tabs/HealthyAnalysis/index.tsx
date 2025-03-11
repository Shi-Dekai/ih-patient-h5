import type { HealthyAnalysisTodos } from '@src/views/HealthProfile/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GaugeChart } from '@src/components/GaugeChart'
import { GpmButton } from '@src/components/UI'
import { router } from '@src/router'
import { BubbleTips } from '@src/views/HealthProfile/components/BubbleTips'
import { CustomCard } from '@src/views/HealthProfile/components/CustomCard'
import { getHealthyAnalysisTodos } from '@src/views/HealthProfile/server.ts'
import { showGaugeChartTips } from '@src/views/HealthProfile/utils.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const componentProps = {
    typeIndex: {
        type: Number,
        required: true,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const healthyTodos = ref<HealthyAnalysisTodos[]>([])

        const healthyAnalysisTodosGet = async () => {
            const { data } = await getHealthyAnalysisTodos()
            const todoMap = {
                bld_prs: { buttonText: '去完成' },
                fbg: { buttonText: '去完成' },
                prpgd_edu: { buttonText: '去看看' },
            }
            healthyTodos.value = data.map(v => ({ ...v, ...todoMap[v.type as keyof typeof todoMap] }))
        }

        const handleTodoItemClick = (item: HealthyAnalysisTodos) => {
            if (item.type === 'bld_prs') {
                router.push({ name: 'HealthMonitor', query: { tab: 'bloodPressure' } })
            } else if (item.type === 'fbg') {
                router.push({ name: 'HealthMonitor', query: { tab: 'bloodSugar' } })
            } else if (item.type === 'prpgd_edu') {
                router.push({ name: 'Community' })
            }
        }

        onMounted(() => {
            healthyAnalysisTodosGet()
        })

        return () => (
            <section class="healthProfileAnalysis">
                <BubbleTips
                    typeIndex={props.typeIndex}
                    text="对您的各方面健康信息，包括年龄、体质指数、血压、血糖、生活习惯、临床信息等方面进行量化赋分。分值越高，健康状态越好。"
                />
                <CustomCard
                    hiddenTitleExtra
                    v-slots={{
                        title: () => (
                            <>
                                个人健康指数
                                {' '}
                                <IconCustom onClick={showGaugeChartTips} icon="question-outlined" />
                            </>
                        ),
                    }}
                >
                    <GaugeChart />
                </CustomCard>
                {
                    !!healthyTodos.value.length && (
                        <CustomCard title="健康小目标" hiddenTitleExtra>
                            {healthyTodos.value.map(item => (
                                <div key={item.title} class="healthProfileAnalysis-todoItem" onClick={() => handleTodoItemClick(item)}>
                                    <div class="healthProfileAnalysis-todoItem-content">
                                        <p>{item.title}</p>
                                        <span>{item.desc}</span>
                                    </div>
                                    <div class="healthProfileAnalysis-todoItem-button">
                                        {item.is_complete ? (
                                            <GpmButton type="primary" round disabled plain>已完成</GpmButton>
                                        ) : (
                                            <GpmButton type="primary" round>
                                                {item.buttonText}
                                            </GpmButton>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </CustomCard>
                    )
                }

            </section>
        )
    },
    { name: 'HealthyAnalysis', props: componentProps },
)
