import type { Evaluation } from '@src/views/User/PersonalizedAssessment/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmButton } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { EVALUATION_STATUS } from '@src/views/User/PersonalizedAssessment/dict.ts'
import { createInstanceId, getEvaluationList, getEvaluationResult, getEvaluationSubmit, relatedInstanceId } from '@src/views/User/PersonalizedAssessment/server.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserPersonalizedAssessment')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserPersonalizedAssessment = defineComponent(
    (props: ComponentProps) => {
        const handleQuestionSubmit = async (item: Evaluation) => {
            showLoadingToast()
            const { data } = await createInstanceId({ component_uuid: item.biz_code })
            await relatedInstanceId({ com_resource_id: data.instance_id })
            const { data: dataSubmit } = await getEvaluationSubmit({ instance_id: data.instance_id })
            closeToast()
            router.push({ name: 'Questionnaire', query: { url: dataSubmit.answer_url } })
        }
        const handleQuestionResult = async (item: Evaluation) => {
            showLoadingToast()
            const { data } = await getEvaluationResult({ instance_id: item.com_resource_id })
            closeToast()
            router.push({ name: 'Questionnaire', query: { url: data.result_url } })
        }
        return () => (
            <div class={bem()}>
                <GpmDataList
                    request={getEvaluationList}
                    listItem={({ item }) => (
                        <GlobalCard class={bem('card')} title={item.eval_name} border>
                            <div class={bem('card-tag')}>{EVALUATION_STATUS.label[item.status]}</div>
                            <div class={bem('card-body')}>
                                <div>
                                    <label>填写时间：</label>
                                    <p>{ item.finish_time || '--' }</p>
                                </div>
                            </div>
                            {
                                item.status !== EVALUATION_STATUS.CANCEL
                                && (
                                    <div class={bem('card-footer')}>
                                        {
                                            item.status === EVALUATION_STATUS.WAIT
                                                ? <GpmButton type="primary" onClick={() => handleQuestionSubmit(item)}>立即填写</GpmButton>
                                                : <GpmButton type="primary" onClick={() => handleQuestionResult(item)}>查看详情</GpmButton>
                                        }
                                    </div>
                                )
                            }
                        </GlobalCard>
                    )}
                />
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserPersonalizedAssessment
