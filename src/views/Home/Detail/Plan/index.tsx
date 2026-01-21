import type { ExtractPublicPropTypes } from 'vue'
import { GpmTitle } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmDatePicker, GpmField, GpmRadio, GpmRadioGroup } from '@src/components/UI'
import { showPopupCustom } from '@src/hooks/usePopup/functionCall.tsx'
import { createNamespace } from '@src/utils/create.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('TaskDetailPlan')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const TaskDetailPlan = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GlobalCard title="复查项目" border colorful>
                    <GpmRadioGroup class={bem('list')}>
                        <GpmRadio icon-size="20" label-position="left">
                            <div class={bem('list-item')}>
                                <span><IconCustom size={24} icon="task/plan" /></span>
                                <em>血常规</em>
                            </div>
                        </GpmRadio>
                    </GpmRadioGroup>
                    <div class={bem('form')}>
                        <GpmField
                            label="复查时间："
                            placeholder="请选择"
                            isLink
                            inputAlign="right"
                            readonly
                            clickable
                            onClick={() => {
                                showPopupCustom({
                                    component: GpmDatePicker,
                                    componentProps: {
                                        title: '选择日期',
                                        formatter: (type, option) => {
                                            if (type === 'year') {
                                                option.text += '年'
                                            }
                                            if (type === 'month') {
                                                option.text += '月'
                                            }
                                            if (type === 'day') {
                                                option.text += '日'
                                            }
                                            return option
                                        },
                                    },
                                })
                            }}
                        />
                        <GpmTitle icon="task/plan" size="content" text="备注说明" />
                        <GpmField type="textarea" placeholder="用文字记录您的复查计划" />
                    </div>
                </GlobalCard>
            </div>
        )
    },
    { name, props: componentProps },
)

export default TaskDetailPlan
