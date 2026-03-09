import type { TaskList } from '@src/views/Home/server.ts'
import type { ConfigType } from 'dayjs'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmTitle } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmCalendar, GpmCheckbox, GpmEmpty, GpmLoading, GpmTab, GpmTabs } from '@src/components/UI'
import { showPopupCustom } from '@src/hooks/usePopup/functionCall.tsx'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { formatTime, getCurrentWeekDates } from '@src/utils/time.ts'
import { showToast } from '@src/utils/toast.ts'
import { COMPONENT_TYPE, TASK_STATUS } from '@src/views/Home/dict.ts'
import { getTaskCount, getTaskList, getTaskStatus } from '@src/views/Home/server.ts'
import { IconCustom, IconLockOutlined, IconRightOutlined } from 'gupo-icons-vue3'
import { groupBy } from 'gupo-utils'
import { useMountedOrActivated } from 'gupo-utils/hooks'
import { computed, defineComponent, onActivated, onMounted, ref } from 'vue'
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
        const taskStatus = ref<Record<string, boolean>>({})
        const taskStatusGet = async () => {
            const { data } = await getTaskStatus({ start_plan_time: `${formatTime({ format: false }).add(-12, 'month').format('YYYY-MM-DD')} 00:00:00`, end_plan_time: `${formatTime({ format: false }).add(12, 'month').format('YYYY-MM-DD')} 23:59:59`, page_size: 999, page_num: 1 })
            const _groupDateData = groupBy(data.list || [], item => formatTime({ time: item.plan_time, format: 'YYYY-MM-DD' }))
            taskStatus.value = Object.keys(_groupDateData).reduce((result, key) => {
                result[key] = _groupDateData[key].every(v => v.status === TASK_STATUS.COMPLETED)
                return result
            }, {})
        }
        const initTask = () => {
            pageKey.value += 1
            taskCountGet()
        }
        useMountedOrActivated(() => {
            taskCountGet()
            taskStatusGet()
        })

        const TaskTab = defineComponent((props) => {
            const tasks = ref<TaskList['list']>([])
            const tasksGroup = computed(() => groupBy(tasks.value, item => formatTime({ time: item.plan_time, format: 'HH:mm' })))
            const loading = ref(false)
            const tasksGet = async () => {
                const { data } = await getTaskList({ status: props.status, start_plan_time: `${currentDay.value} 00:00:00`, end_plan_time: `${currentDay.value} 23:59:59`, page_size: 999, page_num: 1 })
                tasks.value = data.list || []
            }
            useMountedOrActivated(async (isMounted) => {
                if (isMounted) loading.value = true
                await tasksGet()
                loading.value = false
            })
            const isFeatureDate = (date: ConfigType) => formatTime({ time: date, format: false }).isAfter(new Date(), 'day')
            return () => (
                <div class={bem('tabsItem')}>
                    {
                        loading.value
                            ? (
                                    <div g-flex g-items-center g-justify-center g-pt-1em>
                                        <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                    </div>
                                )
                            : tasks.value.length === 0 ? <GpmEmpty description="暂无数据" /> : Object.keys(tasksGroup.value).map(key => (
                                <div key={key}>
                                    <div class={bem('tabsItem-title')}>{ key }</div>
                                    <GlobalCard>
                                        {
                                            tasksGroup.value[key].map(item => (
                                                <div
                                                    key={item.id}
                                                    class={bem('tabsItem-card')}
                                                    onClick={() => {
                                                        if (isFeatureDate(item.plan_time)) return showToast({ message: '未到开始时间' })
                                                        const query = { instance_id: item.com_resource_id, status: item.status }
                                                        if (item.biz_com_id === COMPONENT_TYPE.MISSION) {
                                                            router.push({ name: 'TaskDetailMission', query })
                                                        } else if (item.biz_com_id?.includes('task:questionnaire')) {
                                                            router.push({ name: 'TaskDetailQuestionnaire', query })
                                                        } else {
                                                            router.push({ name: 'TaskDetailPlan', query })
                                                        }
                                                    }}
                                                >
                                                    <IconCustom icon="task/weight" />
                                                    <GpmTitle size="content">
                                                        {item.task_name}
                                                        ：
                                                        { item.remark || '-'}
                                                    </GpmTitle>
                                                    {
                                                        isFeatureDate(item.plan_time)
                                                            ? <IconLockOutlined />
                                                            : <GpmCheckbox modelValue={item.status === TASK_STATUS.COMPLETED} />
                                                    }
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
                                switchMode: 'month',
                                minDate: formatTime({ format: false }).add(-12, 'month').toDate(),
                                maxDate: formatTime({ format: false }).add(12, 'month').toDate(),
                                onConfirm: (date) => {
                                    currentDay.value = formatTime({ time: date })
                                    weekDays.value = getCurrentWeekDates(date)
                                    _close()
                                    initTask()
                                },
                            },
                            componentSlots: {
                                text: day => <em class={bem('calendarDay', { [taskStatus.value[formatTime({ time: day.date })] === undefined ? 'empty' : (taskStatus.value[formatTime({ time: day.date })] ? 'finish' : 'unfinish')]: true })}>{ day.text }</em>,
                            },
                            poppable: false,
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
                                class={{ active: currentDay.value === v.format, [taskStatus.value[v.format] === undefined ? 'empty' : (taskStatus.value[v.format] ? 'finish' : 'unfinish')]: true }}
                                onClick={() => {
                                    currentDay.value = v.format
                                    initTask()
                                }}
                            >
                                <p>{ v.dayText }</p>
                                <em>{ v.date }</em>
                            </li>
                        ))
                    }
                </ul>
                <GpmTabs class={bem('tabs')} shrink key={pageKey.value}>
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
