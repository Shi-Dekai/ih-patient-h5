import type { TaskList } from '@src/views/Home/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmTitle } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmCalendar, GpmCheckbox, GpmLoading, GpmTab, GpmTabs } from '@src/components/UI'
import { showPopupCustom } from '@src/hooks/usePopup/functionCall.tsx'
import { createNamespace } from '@src/utils/create.ts'
import { formatTime, getCurrentWeekDates } from '@src/utils/time.ts'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { getTaskCount, getTaskList } from '@src/views/Home/server.ts'
import { IconCustom, IconRightOutlined } from 'gupo-icons-vue3'
import { groupBy } from 'gupo-utils'
import { computed, defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('Tasks')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const Tasks = defineComponent(
    (props: ComponentProps) => {
        const currentDay = ref(formatTime({}))
        const weekDays = ref(getCurrentWeekDates())
        const pageKey = ref(0)

        const taskCount = ref<Partial<Record<keyof typeof TASK_STATUS.label, string>>>({})
        const taskCountGet = async () => {
            const { data } = await getTaskCount({ start_plan_time: `${currentDay.value} 00:00:00`, end_plan_time: `${currentDay.value} 23:59:59` })
            taskCount.value = data
        }

        onMounted(() => {
            taskCountGet()
        })

        const TaskTab = defineComponent((props) => {
            const tasks = ref<TaskList['list']>([])
            const tasksGroup = computed(() => groupBy(tasks.value, item => formatTime({ time: item.plan_time, format: 'mm-ss' })))
            const loading = ref(false)
            const tasksGet = async () => {
                loading.value = true
                const { data } = await getTaskList({ status: props.status, start_plan_time: `${currentDay.value} 00:00:00`, end_plan_time: `${currentDay.value} 23:59:59` })
                loading.value = false
                tasks.value = data.list
            }

            onMounted(() => {
                tasksGet()
            })
            return () => (
                <div class={bem('tabsItem')}>
                    {
                        loading.value
                            ? (
                                    <div g-flex g-items-center g-justify-center g-pt-1em>
                                        <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                    </div>
                                )
                            : Object.keys(tasksGroup.value).map(key => (
                                    <div key={key}>
                                        <div class={bem('tabsItem-title')}>{ key }</div>
                                        <GlobalCard>
                                            {
                                                tasksGroup.value[key].map(item => (
                                                    <div key={item.id} class={bem('tabsItem-card')}>
                                                        <IconCustom icon="task/weight" />
                                                        <GpmTitle size="content">
                                                            { item.task_name }
                                                        </GpmTitle>
                                                        <GpmCheckbox modelValue={item.status === TASK_STATUS.COMPLETED} />
                                                    </div>
                                                ))
                                            }
                                        </GlobalCard>
                                    </div>
                                ))

                    }

                </div>
            )
        }, { props: ['status'] })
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
                                    pageKey.value += 1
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
                                    pageKey.value += 1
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
                        [{ title: '全部', status: undefined }, { title: `已打卡(${taskCount.value[TASK_STATUS.COMPLETED] || 0})`, status: TASK_STATUS.COMPLETED }, { title: `未打卡(${taskCount.value[TASK_STATUS.PENDING] || 0})`, status: TASK_STATUS.PENDING }].map(v => (
                            <GpmTab title={v.title}>
                                <TaskTab status={v.status} />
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
