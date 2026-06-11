import type { Evaluation } from '@src/views/User/PersonalizedAssessment/server.ts'
import type { PropType } from 'vue'
import { GpmBottomButton, GpmDataList } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmButton } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { EVALUATION_STATUS } from '@src/views/User/PersonalizedAssessment/dict.ts'
import { getEvaluationList, getEvaluationResult, getEvaluationSubmit } from '@src/views/User/PersonalizedAssessment/server.ts'
import { defineComponent } from 'vue'

const [, bem] = createNamespace('UserPersonalizedAssessment')

const componentProps = {
    stage: {
        type: Number as PropType<0 | 9>,
        required: true,
    },
    projectId: {
        type: String,
        default: '',
    },
    userProjectId: {
        type: String,
        default: '',
    },
    userPlanId: {
        type: String,
        default: '',
    },
    reportInstanceId: {
        type: String,
        default: '',
    },
    reportButtonText: {
        type: String,
        default: '',
    },
    startTime: {
        type: String,
        default: '',
    },
    endTime: {
        type: String,
        default: '',
    },
} as const

export const PersonalizedAssessmentList = defineComponent({
    name: 'PersonalizedAssessmentList',
    props: componentProps,
    setup(props) {
        const handleQuestionSubmit = async (item: Evaluation) => {
            showLoadingToast()
            const { data } = await getEvaluationSubmit({ instance_id: item.com_resource_id })
            closeToast()
            router.push({ name: 'Questionnaire', query: { url: encodeURIComponent(data.answer_url) } })
        }

        const handleQuestionResult = async (item: Evaluation) => {
            showLoadingToast()
            const { data } = await getEvaluationResult({ instance_id: item.com_resource_id })
            closeToast()
            router.push({ name: 'Questionnaire', query: { url: encodeURIComponent(data.result_url) } })
        }

        const handleReportView = () => {
            if (!props.reportInstanceId)
                return

            router.push({
                name: 'UserPersonalizedAssessmentReport',
                query: {
                    stage: `${props.stage}`,
                    id: props.reportInstanceId,
                    project_id: props.projectId,
                    user_project_id: props.userProjectId,
                    user_plan_id: props.userPlanId,
                    start_time: props.startTime,
                    end_time: props.endTime,
                },
            })
        }

        return () => (
            <div class={bem('tabPane')}>
                <GpmDataList
                    key={`${props.stage}-${props.userProjectId}`}
                    request={getEvaluationList}
                    requestParams={{ stage: props.stage, user_project_id: props.userProjectId }}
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
                {
                    !!props.reportInstanceId && !!props.reportButtonText && (
                        <GpmBottomButton
                            buttons={[
                                {
                                    text: props.reportButtonText,
                                    onClick: handleReportView,
                                },
                            ]}
                        />
                    )
                }
            </div>
        )
    },
})

export default PersonalizedAssessmentList
