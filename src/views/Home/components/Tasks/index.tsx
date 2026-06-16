import type { ExtractPublicPropTypes } from 'vue'
import { GpmTitle } from '@gupo-mobile/ui'
import notFormulated from '@src/assets/task/not-formulated.png'
import { GpmButton, GpmCalendar, GpmTab, GpmTabs } from '@src/components/UI'
import { showPopupCustom } from '@src/hooks/usePopup/functionCall.tsx'
import { router } from '@src/router'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { formatTime, getCurrentWeekDates } from '@src/utils/time.ts'
import { TasksList } from '@src/views/Home/components/Tasks/TasksList.tsx'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { getTaskCount, getTaskStatus, manageApplyRecordGet } from '@src/views/Home/server.ts'
import { IconRightOutlined } from 'gupo-icons-vue3'
import { groupBy } from 'gupo-utils'
import { useMountedOrActivated } from 'gupo-utils/hooks'
import { computed, defineComponent, ref, watch } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('Tasks')

const componentProps = {
    hideTitle: Boolean,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const specialServicesVisible = import.meta.env.VITE_HOME_SPECIAL_SERVICES_VISIBLE === 'true'
const MANAGE_APPLICATION_STATUS = {
    PENDING: 0,
} as const

interface ManageApplicationRecord {
    apply_status?: number | string
}

export const Tasks = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        const currentDay = ref(formatTime({}))
        const weekDays = ref(getCurrentWeekDates())
        const pageKey = ref(0)
        const showManageApplicationEmpty = computed(() => specialServicesVisible && storeUser.manageInfo.plan_status === 0)
        const latestManageApplicationStatus = ref<number | null>()
        const manageApplicationButtonText = computed(() => {
            if (latestManageApplicationStatus.value === undefined)
                return ''
            if (latestManageApplicationStatus.value === null)
                return '我要申请管理'
            if (latestManageApplicationStatus.value === MANAGE_APPLICATION_STATUS.PENDING)
                return '申请待审核'
            return ''
        })

        const taskCount = ref<Partial<Record<keyof typeof TASK_STATUS.label, string>>>({})
        const taskCountGet = async () => {
            const { data } = await getTaskCount({ start_plan_time: `${currentDay.value} 00:00:00`, end_plan_time: `${currentDay.value} 23:59:59` })
            taskCount.value = data
        }
        const taskStatus = ref<Record<string, boolean>>({})
        const taskStatusGet = async () => {
            const { data } = await getTaskStatus({ start_plan_time: `${formatTime({ format: false }).add(-12, 'month').format('YYYY-MM-DD')} 00:00:00`, end_plan_time: `${formatTime({ format: false }).add(12, 'month').format('YYYY-MM-DD')} 23:59:59`, page_size: 999999, page_num: 1 })
            const _groupDateData = groupBy(data.list || [], item => formatTime({ time: item.plan_time, format: 'YYYY-MM-DD' }))
            taskStatus.value = Object.keys(_groupDateData).reduce<Record<string, boolean>>((result, key) => {
                result[key] = _groupDateData[key].every(v => v.status === TASK_STATUS.COMPLETED)
                return result
            }, {})
        }
        const getTaskCountValue = (status: keyof typeof TASK_STATUS.label) => Number(taskCount.value[status] || 0)
        const getUnclockedTaskCount = () => [TASK_STATUS.PENDING, TASK_STATUS.TIMEOUT, TASK_STATUS.EXPIRED]
            .reduce((total, status) => total + getTaskCountValue(status), 0)
        const initTask = () => {
            pageKey.value += 1
            taskCountGet()
        }
        const manageApplicationRecordGet = async () => {
            if (!showManageApplicationEmpty.value || !storeUser.token) {
                latestManageApplicationStatus.value = undefined
                return
            }

            const res = await manageApplyRecordGet({
                page_number: 1,
                page_size: 1,
                c_user_id: storeUser.user.account_id,
                name: storeUser.user.real_name,
            })
            const latestRecord = res?.data?.results?.[0] as ManageApplicationRecord | undefined
            latestManageApplicationStatus.value = latestRecord ? Number(latestRecord.apply_status) : null
        }
        const showDatePicker = () => {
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
        }
        useMountedOrActivated(() => {
            taskCountGet()
            taskStatusGet()
            manageApplicationRecordGet()
        })
        watch(showManageApplicationEmpty, manageApplicationRecordGet)

        return () => (
            <div class={bem()}>
                {
                    !props.hideTitle && (
                        <GpmTitle>
                            任务管理
                            <em onClick={showDatePicker}>
                                全部日期
                                <IconRightOutlined />
                            </em>
                        </GpmTitle>
                    )
                }
                {
                    props.hideTitle && !showManageApplicationEmpty.value && (
                        <div class={bem('calendarAction')} onClick={showDatePicker}>
                            全部日期
                            <IconRightOutlined />
                        </div>
                    )
                }
                {
                    showManageApplicationEmpty.value
                        ? (
                                <div class={bem('manageEmpty')}>
                                    <img class={bem('manageEmpty-image')} src={notFormulated} alt="" />
                                    <p class={bem('manageEmpty-title')}>您当前没有正在进行中的方案哦～</p>
                                    {!!manageApplicationButtonText.value && (
                                        <GpmButton
                                            class={bem('manageEmpty-button')}
                                            type="primary"
                                            round
                                            onClick={() => router.push({ name: 'HomeManageApplication' })}
                                        >
                                            {manageApplicationButtonText.value}
                                        </GpmButton>
                                    )}
                                </div>
                            )
                        : (
                                <>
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
                                            [{ title: '全部', status: undefined }, { title: `已打卡(${getTaskCountValue(TASK_STATUS.COMPLETED)})`, status: TASK_STATUS.COMPLETED }, { title: `未打卡(${getUnclockedTaskCount()})`, status: TASK_STATUS.PENDING }].map(v => (
                                                <GpmTab title={v.title}>
                                                    <TasksList status={v.status} timeStart={currentDay.value} timeEnd={currentDay.value} />
                                                </GpmTab>
                                            ),
                                            )
                                        }
                                    </GpmTabs>
                                </>
                            )
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default Tasks
