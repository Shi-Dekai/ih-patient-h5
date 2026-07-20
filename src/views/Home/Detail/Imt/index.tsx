import imageClock from '@src/assets/svg/task/blood-time.svg'
import imt1 from '@src/assets/svg/task/imt-1.svg'
import imt2 from '@src/assets/svg/task/imt-2.svg'
import imt3 from '@src/assets/svg/task/imt-3.svg'
import imt4 from '@src/assets/svg/task/imt-4.svg'
import imt5 from '@src/assets/svg/task/imt-5.svg'
import imt6 from '@src/assets/svg/task/imt-6.svg'
import imt7 from '@src/assets/svg/task/imt-7.svg'
import imt8 from '@src/assets/svg/task/imt-8.svg'
import imt9 from '@src/assets/svg/task/imt-9.svg'
import { GpmButton, GpmLoading, GpmPopup } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { dayjs } from '@src/utils/time.ts'
import { showToast } from '@src/utils/toast.ts'
import { confirmPlanDetail, getPlanDetail } from '@src/views/Home/Detail/Plan/server.ts'
import { TimePickerPopup } from '@src/views/Home/Detail/shared/components/TimePickerPopup.tsx'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import './styles.scss'

interface AssessmentOption {
    label: string
    value: number
    icon: keyof typeof ICONS
    color: string
}

interface ImtResultData {
    punch_time?: string
    fatigue_value?: number | string
    dyspnoea_value?: number | string
    duration?: number | string
}

const ICONS = {
    'imt-1': imt1,
    'imt-2': imt2,
    'imt-3': imt3,
    'imt-4': imt4,
    'imt-5': imt5,
    'imt-6': imt6,
    'imt-7': imt7,
    'imt-8': imt8,
    'imt-9': imt9,
} as const

const FATIGUE_OPTIONS: AssessmentOption[] = [
    { label: '极轻', value: 6, icon: 'imt-1', color: '#00e1d0' },
    { label: '极轻', value: 7, icon: 'imt-1', color: '#00e1d0' },
    { label: '极轻', value: 8, icon: 'imt-1', color: '#00e1d0' },
    { label: '很轻', value: 9, icon: 'imt-2', color: '#2aff60' },
    { label: '很轻', value: 10, icon: 'imt-2', color: '#2aff60' },
    { label: '比较轻', value: 11, icon: 'imt-3', color: '#99ff00' },
    { label: '比较轻', value: 12, icon: 'imt-3', color: '#99ff00' },
    { label: '有点用力', value: 13, icon: 'imt-4', color: '#ccff00' },
    { label: '有点用力', value: 14, icon: 'imt-4', color: '#ccff00' },
    { label: '用力', value: 15, icon: 'imt-5', color: '#ffcf00' },
    { label: '用力', value: 16, icon: 'imt-5', color: '#ffcf00' },
    { label: '很用力', value: 17, icon: 'imt-6', color: '#ff9727' },
    { label: '很用力', value: 18, icon: 'imt-6', color: '#ff9727' },
    { label: '极其用力', value: 19, icon: 'imt-7', color: '#ff4466' },
    { label: '极其用力', value: 20, icon: 'imt-7', color: '#ff4466' },
]

const DYSPNOEA_OPTIONS: AssessmentOption[] = [
    { label: '正常', value: 0, icon: 'imt-1', color: '#00e1d0' },
    { label: '很轻微的呼吸困难', value: 0.5, icon: 'imt-2', color: '#2aff60' },
    { label: '非常轻微的呼吸困难', value: 1, icon: 'imt-3', color: '#99ff00' },
    { label: '轻度呼吸困难', value: 2, icon: 'imt-4', color: '#ccff00' },
    { label: '中度呼吸困难', value: 3, icon: 'imt-5', color: '#ffcf00' },
    { label: '存在严重的呼吸困难', value: 4, icon: 'imt-6', color: '#ff9727' },
    { label: '重度呼吸困难', value: 5, icon: 'imt-7', color: '#f26c1c' },
    { label: '重度呼吸困难', value: 6, icon: 'imt-7', color: '#f26c1c' },
    { label: '非常严重的呼吸困难', value: 7, icon: 'imt-8', color: '#ff4466' },
    { label: '非常严重的呼吸困难', value: 8, icon: 'imt-8', color: '#ff4466' },
    { label: '非常严重的呼吸困难', value: 9, icon: 'imt-8', color: '#ff4466' },
    { label: '极度呼吸困难，达到极限', value: 10, icon: 'imt-9', color: '#c10123' },
]

const FATIGUE_GRADIENT = 'linear-gradient(90deg, #00e1d0 0%, #2aff60 15%, #99ff00 32%, #ccff00 50%, #ffcf00 70%, #ff9727 85%, #ff4466 100%)'
const DYSPNOEA_GRADIENT = 'linear-gradient(90deg, #00e1d0 0%, #2aff60 15%, #99ff00 28%, #ccff00 39%, #ffcf00 50%, #ff9727 62%, #f26c1c 73%, #ff4466 84%, #c10123 100%)'
const [name, bem] = createNamespace('TaskDetailImt')

const currentTimeValues = () => {
    const current = new Date()
    return [current.getHours(), current.getMinutes(), current.getSeconds()]
}
const formatTimeValues = (values: number[]) => values.map(value => `${value}`.padStart(2, '0')).join(':')
const parseTimeValues = (value?: string) => `${value || ''}`.split(':').map(item => Number(item) || 0)
const firstValue = (source: Record<string, any>, keys: string[]) => keys.map(key => source?.[key]).find(value => value !== undefined && value !== null && value !== '')
const positiveNumber = (value: unknown, fallback: number) => {
    const number = Number(`${value ?? ''}`.match(/\d+(?:\.\d+)?/)?.[0])
    return Number.isFinite(number) && number > 0 ? number : fallback
}
const findOptionIndex = (options: AssessmentOption[], value: unknown) => {
    const index = options.findIndex(option => option.value === Number(value))
    return index >= 0 ? index : 0
}

export const TaskDetailImt = defineComponent(() => {
    const routeQuery = router.currentRoute.value.query
    const loading = ref(true)
    const detail = ref<any>({})
    const state = reactive({
        isRetaking: false,
        timePickerVisible: false,
        durationPopupVisible: false,
        timeValues: currentTimeValues(),
        planDuration: 15,
        durationDraft: '15',
        formData: {
            punchTime: formatTimeValues(currentTimeValues()),
            duration: 15,
            fatigueIndex: 0,
            dyspnoeaIndex: 0,
        },
    })

    const isRecordedView = computed(() => detail.value?.task?.status === TASK_STATUS.COMPLETED && !state.isRetaking)
    const runtimeParams = computed<Record<string, any>>(() => detail.value?.instance?.runtime_params || {})
    const trainingLoad = computed(() => {
        const raw = firstValue(runtimeParams.value, ['training_load', 'imt_load', 'exercise_load', 'training_load_percent', 'muscle_strength_index', 'load', 'resistance', 'training_intensity', 'intensity', 'training_load_name'])
        if (raw === undefined) return '-'
        const text = `${raw}`.trim()
        return /%|肌力指数/.test(text) ? text : `${text}%肌力指数`
    })
    const fatigueOption = computed(() => FATIGUE_OPTIONS[state.formData.fatigueIndex])
    const dyspnoeaOption = computed(() => DYSPNOEA_OPTIONS[state.formData.dyspnoeaIndex])
    const displayPunchTime = computed(() => state.formData.punchTime.slice(0, 5))

    const syncFormData = (data: any) => {
        const params = data?.instance?.runtime_params || {}
        const result = (data?.task?.result_data || {}) as ImtResultData
        state.planDuration = positiveNumber(firstValue(params, ['duration', 'training_duration', 'imt_duration', 'exercise_duration', 'duration_minutes', 'plan_duration']), 15)
        state.formData.duration = isRecordedView.value ? positiveNumber(result.duration, state.planDuration) : state.planDuration
        state.formData.fatigueIndex = isRecordedView.value ? findOptionIndex(FATIGUE_OPTIONS, result.fatigue_value) : 0
        state.formData.dyspnoeaIndex = isRecordedView.value ? findOptionIndex(DYSPNOEA_OPTIONS, result.dyspnoea_value) : 0
        state.formData.punchTime = result.punch_time && isRecordedView.value
            ? dayjs(result.punch_time).format('HH:mm:ss')
            : formatTimeValues(state.timeValues)
        state.timeValues = parseTimeValues(state.formData.punchTime)
    }

    const detailGet = async () => {
        loading.value = true
        const { data } = await getPlanDetail({ instance_id: `${routeQuery.instance_id || ''}` })
        detail.value = data
        state.isRetaking = false
        syncFormData(data)
        loading.value = false
    }

    const resetFormData = () => {
        state.timeValues = currentTimeValues()
        state.formData.punchTime = formatTimeValues(state.timeValues)
        state.formData.duration = state.planDuration
        state.formData.fatigueIndex = 0
        state.formData.dyspnoeaIndex = 0
    }

    const openDurationPopup = () => {
        state.durationDraft = `${state.formData.duration}`
        state.durationPopupVisible = true
    }

    const saveDuration = () => {
        const duration = positiveNumber(state.durationDraft, 0)
        if (!duration) return showToast({ message: '请输入训练时长' })
        state.formData.duration = duration
        state.durationPopupVisible = false
    }

    const handleSubmit = async () => {
        await confirmPlanDetail({
            instance_id: `${routeQuery.instance_id || ''}`,
            result_data: {
                punch_time: dayjs().format(`YYYY-MM-DD ${state.formData.punchTime}`),
                fatigue_value: fatigueOption.value.value,
                dyspnoea_value: dyspnoeaOption.value.value,
                duration: state.formData.duration,
            },
        })
        await showDialog({ title: '提示', message: '提交成功' })
        await detailGet()
    }

    const assessmentCard = (title: string, option: AssessmentOption, index: number, max: number, gradient: string, onInput?: (index: number) => void) => (
        <section class={[bem('assessmentCard'), { [bem('assessmentCard--recorded')]: !onInput }]}>
            <div class={bem('assessmentHeader')}>
                <h2 class={bem('assessmentTitle')}>{title}</h2>
                {!onInput && (
                    <div class={bem('assessmentResult')} style={{ color: option.color }}>
                        <img src={ICONS[option.icon]} alt="" />
                        <span>{option.label}</span>
                    </div>
                )}
            </div>
            <p class={bem('assessmentDescription')}>您可以根据在训练后的主观感受，来进行选择</p>
            {onInput && (
                <div class={bem('assessmentValue')} style={{ color: option.color }}>
                    <img src={ICONS[option.icon]} alt="" />
                    <span>{`${option.value} ${option.label}`}</span>
                </div>
            )}
            {onInput && (
                <div class={bem('rangeWrap')} style={{ '--imt-gradient': gradient }}>
                    <input
                        class={bem('range')}
                        type="range"
                        min="0"
                        max={`${max}`}
                        step="1"
                        value={`${index}`}
                        aria-label={title}
                        onInput={event => onInput(Number((event.target as HTMLInputElement).value))}
                    />
                </div>
            )}
        </section>
    )

    onMounted(detailGet)

    return () => (
        <div class={bem()}>
            {loading.value
                ? <div class={bem('loading')}><GpmLoading size="24px" vertical>加载中...</GpmLoading></div>
                : (
                        <main class={bem('content')}>
                            <h1 class={bem('heading')}>训练情况</h1>
                            <section class={bem('trainingCard')}>
                                <div class={bem('trainingRow')}>
                                    <span>训练负荷：</span>
                                    <strong class={{ [bem('readonly')]: !isRecordedView.value }}>{trainingLoad.value}</strong>
                                </div>
                                <button class={bem('trainingRow')} type="button" disabled={isRecordedView.value} onClick={openDurationPopup}>
                                    <span>训练时长：</span>
                                    <strong>{`${state.formData.duration}分钟`}</strong>
                                    {!isRecordedView.value && <i class={bem('rowArrow')} />}
                                </button>
                            </section>

                            {assessmentCard('Borg劳累评估', fatigueOption.value, state.formData.fatigueIndex, FATIGUE_OPTIONS.length - 1, FATIGUE_GRADIENT, isRecordedView.value ? undefined : index => (state.formData.fatigueIndex = index))}
                            {assessmentCard('Borg气促评估', dyspnoeaOption.value, state.formData.dyspnoeaIndex, DYSPNOEA_OPTIONS.length - 1, DYSPNOEA_GRADIENT, isRecordedView.value ? undefined : index => (state.formData.dyspnoeaIndex = index))}

                            <div class={bem('footer')}>
                                {isRecordedView.value
                                    ? (
                                            <button
                                                class={bem('submitButton')}
                                                type="button"
                                                onClick={() => {
                                                    state.isRetaking = true
                                                    resetFormData()
                                                }}
                                            >
                                                重新打卡
                                            </button>
                                        )
                                    : (
                                            <>
                                                <button class={bem('timeButton')} type="button" onClick={() => (state.timePickerVisible = true)}>
                                                    <span>
                                                        <img src={imageClock} alt="" />
                                                        {displayPunchTime.value}
                                                    </span>
                                                    <i />
                                                </button>
                                                <button class={bem('submitButton')} type="button" onClick={handleSubmit}>提交</button>
                                            </>
                                        )}
                            </div>

                            <GpmPopup show={state.durationPopupVisible} position="bottom" round onUpdate:show={show => (state.durationPopupVisible = show)}>
                                <div class={bem('popup')}>
                                    <div class={bem('popupHeader')}>
                                        <span>训练时长</span>
                                        <button type="button" onClick={() => (state.durationPopupVisible = false)}>×</button>
                                    </div>
                                    <div class={bem('durationField')}>
                                        <input
                                            inputmode="numeric"
                                            type="number"
                                            min="1"
                                            value={state.durationDraft}
                                            onInput={event => (state.durationDraft = `${(event.target as HTMLInputElement).value || ''}`.replace(/\D/g, ''))}
                                        />
                                        <span>分钟</span>
                                    </div>
                                    <GpmButton class={bem('popupSubmit')} type="primary" onClick={saveDuration}>保存</GpmButton>
                                </div>
                            </GpmPopup>

                            <TimePickerPopup
                                show={state.timePickerVisible}
                                modelValue={state.timeValues}
                                bem={bem}
                                onClose={() => (state.timePickerVisible = false)}
                                onConfirm={(value) => {
                                    state.timeValues = value
                                    state.formData.punchTime = formatTimeValues(value)
                                    state.timePickerVisible = false
                                }}
                            />
                        </main>
                    )}
        </div>
    )
}, { name })

export default TaskDetailImt
