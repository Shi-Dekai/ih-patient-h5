import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmButton } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { EVALUATION_STATUS } from '@src/views/User/PersonalizedAssessment/dict.ts'
import { getEvaluationList } from '@src/views/User/PersonalizedAssessment/server.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserPersonalizedAssessment')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserPersonalizedAssessment = defineComponent(
    (props: ComponentProps) => {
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
                                        <GpmButton type="primary">{ item.status === EVALUATION_STATUS.WAIT ? '立即填写' : '查看详情' }</GpmButton>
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
