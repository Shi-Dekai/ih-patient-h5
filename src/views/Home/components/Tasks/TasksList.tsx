import type { TaskList } from '@src/views/Home/server.ts'
import type { ConfigType } from 'dayjs'
import type { ExtractPublicPropTypes, PropType } from 'vue'
import { GpmTitle } from '@gupo-mobile/ui'
import taskEmpty from '@src/assets/task/task-empty.png'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmCheckbox, GpmLoading } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { formatTime } from '@src/utils/time.ts'
import { showToast } from '@src/utils/toast.ts'
import { extractMealLabel } from '@src/views/Home/Detail/Diet/title.ts'
import { COMPONENT_TYPE, TASK_STATUS } from '@src/views/Home/dict.ts'
import { getTaskList } from '@src/views/Home/server.ts'
import { IconCustom, IconLockOutlined } from 'gupo-icons-vue3'
import { groupBy } from 'gupo-utils'
import { useMountedOrActivated } from 'gupo-utils/hooks'
import { computed, defineComponent, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('TasksList')

const componentProps = {
    status: Number as PropType<keyof typeof TASK_STATUS.label>,
    timeStart: String,
    timeEnd: String,
    showFilter: Boolean,
    isPlanTime: Boolean,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const TasksList = defineComponent(
    (props: ComponentProps) => {
        const createDietQuery = (item: TaskList['list'][number]) => ({
            instance_id: item.com_resource_id,
            status: item.status,
            ...(extractMealLabel(item.remark) ? { meal_label: extractMealLabel(item.remark) } : {}),
        })
        const isPulseOximetryTask = (bizComId?: string) => bizComId === COMPONENT_TYPE.SPO || bizComId?.includes('spo') || bizComId?.includes('blood-oxygen')
        const isImtTask = (bizComId?: string, taskName?: string) =>
            bizComId === COMPONENT_TYPE.IMT
            || /(?:^|[-:])imt(?:$|[-:])|(?:inspiratory|respiratory)-muscle/i.test(bizComId || '')
            || /IMT呼吸肌训练/i.test(taskName || '')

        const filters = [{ label: '全部', value: '' }].concat(Object.keys(COMPONENT_TYPE.label).map(key => ({ label: COMPONENT_TYPE.label[key], value: key }))).filter(v => ![COMPONENT_TYPE.FLOW_CONTRACT, COMPONENT_TYPE.FLOW_ARCHIVE, COMPONENT_TYPE.MONITOR_ARCHIVE].includes(v.value))
        const activeFilter = ref(filters[0].value)

        const tasks = ref<TaskList['list']>([])
        const tasksGroup = computed(() => {
            const _list = props.isPlanTime ? [...tasks.value].reverse() : tasks.value
            return groupBy(activeFilter.value ? _list.filter(v => v.biz_com_id === activeFilter.value) : _list, item => formatTime({ time: item.plan_time, format: props.isPlanTime ? 'YYYY-MM-DD' : 'HH:mm' }))
        })
        const loading = ref(false)
        const tasksGet = async () => {
            const statusListMap = {
                [TASK_STATUS.COMPLETED]: ['8'],
                [TASK_STATUS.PENDING]: ['0', '1', '7'],
            } as const
            const statusList = props.status === undefined ? undefined : statusListMap[props.status]
            const { data } = await getTaskList({
                status: props.status,
                start_plan_time: `${formatTime({ time: props.timeStart })} 00:00:00`,
                end_plan_time: `${formatTime({ time: props.timeEnd })} 23:59:59`,
                page_size: 999999999,
                page_num: 1,
                ...(statusList ? { status_list: statusList } : {}),
            })
            tasks.value = data.list || []
        }
        useMountedOrActivated(async (isMounted) => {
            if (isMounted) loading.value = true
            await tasksGet()
            loading.value = false
        })
        const isFeatureDate = (date: ConfigType) => formatTime({ time: date, format: false }).isAfter(new Date(), 'day')

        return () => (
            <div class={bem()}>
                {
                    loading.value
                        ? (
                                <div g-flex g-items-center g-justify-center g-pt-1em>
                                    <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                </div>
                            )
                        : tasks.value.length === 0 ? (
                            <div class={bem('empty')}>
                                <img class={bem('empty-image')} src={taskEmpty} alt="" />
                                <p class={bem('empty-title')}>今天没有任务哦</p>
                                <p class={bem('empty-description')}>可以好好休息一下啦～</p>
                            </div>
                        ) : (
                            <div>
                                {
                                    props.showFilter && (
                                        <ul class={bem('filter')}>
                                            {
                                                filters.map(v => (
                                                    <li
                                                        class={{ active: v.value === activeFilter.value }}
                                                        key={v.value}
                                                        onClick={() => {
                                                            activeFilter.value = v.value
                                                        }}
                                                    >
                                                        { v.label }
                                                    </li>
                                                ))
                                            }
                                        </ul>
                                    )
                                }
                                {Object.keys(tasksGroup.value).length === 0
                                    ? (
                                            <div class={bem('empty')}>
                                                <img class={bem('empty-image')} src={taskEmpty} alt="" />
                                                <p class={bem('empty-title')}>今天没有任务哦</p>
                                                <p class={bem('empty-description')}>可以好好休息一下啦～</p>
                                            </div>
                                        )
                                    : Object.keys(tasksGroup.value).map(key => (
                                            <div key={key}>
                                                <div class={bem('title')}>{ props.isPlanTime ? `T+${formatTime({ time: key, format: false }).diff(props.timeStart, 'day')}（${key}）` : key }</div>
                                                {
                                                    tasksGroup.value[key].map(item => (
                                                        <GlobalCard key={item.id}>
                                                            <div
                                                                class={bem('card')}
                                                                onClick={() => {
                                                                    if (isFeatureDate(item.plan_time)) return showToast({ message: '未到开始时间' })
                                                                    if (item.status === TASK_STATUS.EXPIRED) return showToast({ message: '任务已逾期' })
                                                                    const query = { instance_id: item.com_resource_id, status: item.status }
                                                                    if (item.biz_com_id === COMPONENT_TYPE.MISSION) {
                                                                        router.push({ name: 'TaskDetailMission', query })
                                                                    } else if (item.biz_com_id === COMPONENT_TYPE.BP) {
                                                                        router.push({ name: 'TaskDetailBloodPressure', query })
                                                                    } else if (item.biz_com_id === COMPONENT_TYPE.BG) {
                                                                        router.push({ name: 'TaskDetailBloodGlucose', query: { ...query, task_name: item.task_name } })
                                                                    } else if (item.biz_com_id === COMPONENT_TYPE.INGREDIENTS) {
                                                                        if ([TASK_STATUS.PENDING, TASK_STATUS.TIMEOUT, TASK_STATUS.DOING].includes(item.status)) {
                                                                            router.push({ name: 'TaskDetailDiet', query: createDietQuery(item) })
                                                                        } else {
                                                                            router.push({ name: 'TaskDetailDietDetail', query: createDietQuery(item) })
                                                                        }
                                                                    } else if (item.biz_com_id === COMPONENT_TYPE.EXERCISE) {
                                                                        router.push({ name: 'TaskDetailExercise', query })
                                                                    } else if (isImtTask(item.biz_com_id, item.task_name)) {
                                                                        router.push({ name: 'TaskDetailImt', query })
                                                                    } else if (item.biz_com_id === COMPONENT_TYPE.WAISTLINE) {
                                                                        router.push({ name: 'TaskDetailWaistline', query })
                                                                    } else if (item.biz_com_id === COMPONENT_TYPE.WEIGHT) {
                                                                        router.push({ name: 'TaskDetailWeight', query })
                                                                    } else if (isPulseOximetryTask(item.biz_com_id)) {
                                                                        router.push({ name: 'TaskDetailPulseOximetry', query: { ...query, task_name: item.task_name, remark: item.remark } })
                                                                    } else if (item.biz_com_id?.includes('task:questionnaire')) {
                                                                        router.push({ name: 'TaskDetailQuestionnaire', query })
                                                                    } else {
                                                                        router.push({ name: 'TaskDetailPlan', query })
                                                                    }
                                                                }}
                                                            >
                                                                <IconCustom icon={`task/${item.biz_com_id?.replace(':', '-') || 'task-questionnaire-v1'}`} />
                                                                <GpmTitle size="content">
                                                                    {item.task_name}
                                                                    { item.remark ? `：${item.remark}` : ''}
                                                                </GpmTitle>
                                                                {
                                                                    isFeatureDate(item.plan_time)
                                                                        ? <IconLockOutlined />
                                                                        : <GpmCheckbox modelValue={item.status === TASK_STATUS.COMPLETED} />
                                                                }
                                                            </div>
                                                        </GlobalCard>
                                                    ))
                                                }
                                            </div>
                                        ))}
                            </div>
                        )

                }

            </div>
        )
    },
    { name, props: componentProps },
)
