import type { ExtractPublicPropTypes } from 'vue'
import { GpmTitle } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmCalendar, GpmCheckbox, GpmTab, GpmTabs } from '@src/components/UI'
import { showPopupCustom } from '@src/hooks/usePopup/functionCall.tsx'
import { createNamespace } from '@src/utils/create.ts'
import { formatTime, getCurrentWeekDates } from '@src/utils/time.ts'
import { IconCustom, IconRightOutlined } from 'gupo-icons-vue3'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('Tasks')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const Tasks = defineComponent(
    (props: ComponentProps) => {
        const currentDay = ref(formatTime({}))
        const weekDays = ref(getCurrentWeekDates())

        return () => (
            <div class={bem()}>
                <GpmTitle>
                    任务管理
                    <em onClick={() => {
                        const _close = showPopupCustom({
                            component: GpmCalendar,
                            componentProps: {
                                defaultDate: new Date(currentDay.value),
                                title: '选择日期',
                                switchMode: 'year-month',
                                poppable: false,
                                onConfirm: (date) => {
                                    currentDay.value = formatTime({ time: date })
                                    weekDays.value = getCurrentWeekDates(date)
                                    _close()
                                },
                            },
                            componentSlots: {
                                text: day => <em class={bem('calendarDay')}>{ day.text }</em>,
                            },
                        })
                    }}
                    >
                        全部日期
                        <IconRightOutlined />
                    </em>
                </GpmTitle>
                <ul class={bem('shortcut')}>
                    {
                        weekDays.value.map(v => (
                            <li
                                class={{ active: currentDay.value === v.format }}
                                onClick={() => {
                                    currentDay.value = v.format
                                }}
                            >
                                <p>{ v.dayText }</p>
                                <em>{ v.date }</em>
                            </li>
                        ))
                    }
                </ul>
                <GpmTabs class={bem('tabs')} shrink>
                    {
                        ['全部', '已打卡', '未打卡'].map(v => (
                            <GpmTab title={v}>
                                <div class={bem('tabsItem')}>
                                    <div class={bem('tabsItem-title')}>07:00</div>
                                    <GlobalCard>
                                        <div class={bem('tabsItem-card')}>
                                            <IconCustom icon="task/weight" />
                                            <GpmTitle size="content">
                                                体重/体脂监测
                                            </GpmTitle>
                                            <GpmCheckbox modelValue={true} />
                                        </div>
                                    </GlobalCard>
                                </div>
                            </GpmTab>
                        ),
                        )
                    }
                </GpmTabs>
            </div>
        )
    },
    { name, props: componentProps },
)

export default Tasks
