import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton } from '@gupo-mobile/ui'
import { GpmEmpty, GpmTab, GpmTabs } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { getQuestionnaireDetail, getQuestionnaireSubmit } from '@src/views/Home/Detail/Questionnaire/server.ts'
import { IframeQuestionnaire } from '@src/views/Home/Detail/Questionnaire/utils.tsx'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('TaskDetailQuestionnaire')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const TaskDetailQuestionnaire = defineComponent(
    (props: ComponentProps) => {
        const questionnaire = ref('')
        const questionnaireDetailGet = async () => {
            showOverlayLoadingToast()
            const { data } = await getQuestionnaireDetail(router.currentRoute.value.query)
            questionnaire.value = data?.answer_url
            closeToast()
        }
        const questionnaireSubmitGet = async () => {
            showOverlayLoadingToast()
            const { data } = await getQuestionnaireSubmit(router.currentRoute.value.query)
            questionnaire.value = data?.result_data?.answer_url
            closeToast()
        }
        onMounted(() => {
            if ([TASK_STATUS.PENDING, TASK_STATUS.TIMEOUT].includes(Number(router.currentRoute.value.query.status))) {
                questionnaireSubmitGet()
            } else {
                questionnaireDetailGet()
            }
        })
        return () => (
            <div class={bem(undefined, undefined, 'normalFlexWithTabs')}>
                {
                    questionnaire.value
                        ? <IframeQuestionnaire url={`${window.location.search.includes('debug') ? 'http://192.168.6.116:39994' : ''}${questionnaire.value}`} />
                        : <GpmEmpty v-else description="暂无数据" />
                }
                {/* <GpmTabs> */}
                {/*    <GpmTab title="报告结果"> */}
                {/*        <IframeQuestionnaire url={route.query.conclude_url} /> */}
                {/*    </GpmTab> */}
                {/*    <GpmTab title="答题详情"> */}
                {/*        <IframeQuestionnaire url={route.query.result_url} /> */}
                {/*    </GpmTab> */}
                {/* </GpmTabs> */}
                {/* { */}
                {/*    !!Number(route.query.is_editable) */}
                {/*    && ( */}
                {/*        <GpmBottomButton */}
                {/*            round */}
                {/*            buttons={[ */}
                {/*                { text: '重新评估', onClick: () => window.location.href = decodeURIComponent(route.query.answer_url as string) }, */}
                {/*            ]} */}
                {/*        /> */}
                {/*    ) */}
                {/* } */}
            </div>
        )
    },
    { name, props: componentProps },
)

export default TaskDetailQuestionnaire
