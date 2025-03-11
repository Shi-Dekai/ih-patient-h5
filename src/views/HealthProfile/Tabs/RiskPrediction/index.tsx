import type { HealthyGuide } from '@src/views/HealthProfile/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import imageRiskPrediction from '@src/assets/empty/riskPrediction.png'
import { GpmEmpty } from '@src/components/UI'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { BubbleTips } from '@src/views/HealthProfile/components/BubbleTips'
import { CustomCard } from '@src/views/HealthProfile/components/CustomCard'
import { getHealthyGuide } from '@src/views/HealthProfile/server.ts'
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
        const risks = ref<HealthyGuide[]>([])

        const getRiskPrediction = async () => {
            showLoadingToast()
            const { data } = await getHealthyGuide()
            closeToast()
            risks.value = data
        }

        onMounted(() => {
            getRiskPrediction()
        })

        return () => (
            <section class="healthProfileRiskPrediction">
                <BubbleTips typeIndex={props.typeIndex} text="是对你的就医既往史、生活情况、自我管理分析预测你可能的疾病风险。" />
                {risks.value.length !== 0 ? (
                    <CustomCard
                        title="风险预测"
                        v-slots={{
                            headerExtra: () => (
                                <span class="healthProfileRiskPrediction-headerExtra">
                                    共
                                    {' '}
                                    <em>{risks.value.length}</em>
                                    {' '}
                                    项
                                </span>
                            ),
                            default: () => (
                                <div class="healthProfileRiskPrediction-wrapper">
                                    {risks.value.map((item, index) => (
                                        <div class="healthProfileRiskPrediction-item" key={index}>
                                            <div class="healthProfileRiskPrediction-item-header">
                                                <em>{ item.risk_name }</em>
                                                {
                                                    item.risk_level
                                                    && <span>{ item.risk_level }</span>
                                                }
                                            </div>
                                            <div class="healthProfileRiskPrediction-item-header">
                                                <em>
                                                    个人分值：
                                                    { item.self_score }
                                                    分
                                                </em>
                                                <span>
                                                    理想分值：
                                                    { item.ideal_score }
                                                    分
                                                </span>
                                            </div>
                                            {
                                                item.propose ? <div class="healthProfileRiskPrediction-item-content">{ item.propose }</div>
                                                    : item.detail?.split('\\n').map(text => <div key={text} class="healthProfileRiskPrediction-item-content">{ text }</div>)
                                            }
                                        </div>
                                    )) }
                                </div>
                            ),
                        }}
                    >
                    </CustomCard>
                ) : (
                    <GpmEmpty image={imageRiskPrediction} description="您的指标较健康，请保持哦~" />
                )}
            </section>
        )
    },
    { name: 'RiskPrediction', props: componentProps },
)
