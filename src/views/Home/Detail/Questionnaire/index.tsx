import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton } from '@gupo-mobile/ui'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { IframeQuestionnaire } from '@src/views/Home/Detail/Questionnaire/utils.tsx'
import { defineComponent } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('TaskDetailQuestionnaire')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const TaskDetailQuestionnaire = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()

        return () => (
            <div class={bem(undefined, undefined, 'normalFlexWithTabs')}>
                <GpmTabs>
                    <GpmTab title="报告结果">
                        <IframeQuestionnaire url={route.query.conclude_url} />
                    </GpmTab>
                    <GpmTab title="答题详情">
                        <IframeQuestionnaire url={route.query.result_url} />
                    </GpmTab>
                </GpmTabs>
                {
                    !!Number(route.query.is_editable)
                    && (
                        <GpmBottomButton
                            round
                            buttons={[
                                { text: '重新评估', onClick: () => window.location.href = decodeURIComponent(route.query.answer_url as string) },
                            ]}
                        />
                    )
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default TaskDetailQuestionnaire
