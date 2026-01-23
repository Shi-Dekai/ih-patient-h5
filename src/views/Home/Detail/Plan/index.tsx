import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton, GpmTitle } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmButton, GpmDatePicker, GpmField, GpmRadio, GpmRadioGroup, GpmTimePicker } from '@src/components/UI'
import { showPopupCustom } from '@src/hooks/usePopup/functionCall.tsx'
import { createNamespace } from '@src/utils/create.ts'
import { IconCaretUpFilled, IconCustom } from 'gupo-icons-vue3'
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
                <GpmBottomButton
                    various
                    gap
                    buttons={[
                        { text: '取消', onClick: () => {}, render: () => (
                            <GpmButton
                                class={bem('bottomTime')}
                                block
                                onClick={() => {
                                    showPopupCustom({
                                        component: GpmTimePicker,
                                        componentProps: {
                                            title: '选择时间',
                                            formatter: (type, option) => {
                                                if (type === 'hour') {
                                                    option.text += '时'
                                                }
                                                if (type === 'minute') {
                                                    option.text += '分'
                                                }
                                                return option
                                            },
                                        },
                                    })
                                }}
                            >
                                <IconCustom icon="clock" />
                                <em>
                                    15:54
                                </em>
                                <IconCaretUpFilled g-ml-auto />
                            </GpmButton>
                        ) },
                        { text: '提交', onClick: () => {} },
                    ]}
                />
            </div>
        )
    },
    { name, props: componentProps },
)

export default TaskDetailPlan
