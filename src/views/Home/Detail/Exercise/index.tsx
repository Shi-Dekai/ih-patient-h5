import imageDoctorAvatar from '@src/assets/svg/avatar-doctor.svg'
import imageEdit from '@src/assets/svg/task/blood-edit.svg'
import imageClock from '@src/assets/svg/task/blood-time.svg'
import exercisePlaceholder from '@src/assets/svg/task/task-exercise-prescription-v1.svg'
import addFoodButtonIcon from '@src/assets/task/ingredient-add.png'
import imageExplain from '@src/assets/task/ingredient-explain.png'
import { GpmButton, GpmLoading, GpmPopup } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { dayjs } from '@src/utils/time.ts'
import { showToast } from '@src/utils/toast.ts'
import { confirmPlanDetail, getPlanDetail } from '@src/views/Home/Detail/Plan/server.ts'
import { TimePickerPopup } from '@src/views/Home/Detail/shared/components/TimePickerPopup.tsx'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { getExerciseList } from '@src/views/Home/server.ts'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import './styles.scss'

interface ExerciseModeOption {
    id: string
    name: string
    description: string
    image: string
    caloriePerMinute: number
    type: string
}

interface ExerciseFormItem extends ExerciseModeOption {
    selected: boolean
    duration: string
    calorie: number
}

interface ExerciseResultItem {
    calorie?: number | string
    duration?: number | string
    sport_id?: number | string
    sport_desc?: string | null
    sport_name?: string | null
    sport_type?: number | string | null
    calorie_per_minute?: number | string | null
    sport_image?: string | null
}

interface ExerciseResultData {
    punch_time?: string
    sport_list?: ExerciseResultItem[]
    remark?: string | null
    note?: string | null
    content?: string | null
}

const [name, bem] = createNamespace('TaskDetailExercise')

const componentProps = {} as const

const getCurrentTimeValues = () => {
    const current = new Date()
    return [current.getHours(), current.getMinutes(), current.getSeconds()]
}

const padTimeValue = (value: number) => `${value}`.padStart(2, '0')

const formatTimeValues = (values: number[]) => values.map(padTimeValue).join(':')

const parseTimeValues = (value?: string) => {
    const [hour = 0, minute = 0, second = 0] = `${value || ''}`
        .split(':')
        .map(item => Number(item) || 0)
    return [hour, minute, second]
}

const toArray = <T = any,>(value: unknown): T[] => {
    if (Array.isArray(value))
        return value as T[]
    if (value == null)
        return []
    return [value as T]
}

const toNumber = (value: unknown) => {
    if (typeof value === 'number' && Number.isFinite(value))
        return value
    const match = `${value ?? ''}`.match(/-?\d+(?:\.\d+)?/)
    return match ? Number(match[0]) : 0
}

const formatDecimal = (value: number) => {
    const fixed = Number(value.toFixed(1))
    return Number.isInteger(fixed) ? `${fixed}` : `${fixed}`
}

const normalizeExerciseOptions = (value: unknown): ExerciseModeOption[] =>
    toArray<Record<string, any>>(value)
        .map((item, index) => ({
            id: `${item?.id || item?.sport_id || item?.exercise_mode_id || index + 1}`,
            name: `${item?.exercise_mode_name || item?.sport_name || item?.name || ''}`.trim(),
            description: `${item?.exercise_introduction || item?.sport_desc || item?.description || item?.desc || ''}`.trim(),
            image: `${item?.pic_url || item?.pic_address || item?.sport_image || item?.image || ''}`.trim(),
            caloriePerMinute: toNumber(item?.calorie_consumption ?? item?.calorie_per_minute),
            type: `${item?.type || item?.sport_type || ''}`.trim(),
        }))
        .filter(item => item.name)

const getRuntimeExerciseOptions = (detail: any) => {
    const runtimeParams = detail?.instance?.runtime_params || {}
    const source = [
        runtimeParams.exercise_mode_list,
        runtimeParams.sport_list,
        runtimeParams.exercise_modes,
        runtimeParams.sports,
        runtimeParams.exercise_list,
    ].find(value => Array.isArray(value))

    return normalizeExerciseOptions(source)
}

const buildExerciseFormItem = (option: ExerciseModeOption, selected = false, duration = ''): ExerciseFormItem => {
    const durationValue = duration.trim()
    const durationNumber = toNumber(durationValue)
    const calorie = Number((durationNumber * option.caloriePerMinute).toFixed(1))

    return {
        ...option,
        selected,
        duration: durationValue,
        calorie,
    }
}

const normalizeResultItems = (detail: any) => {
    const optionMap = new Map(getRuntimeExerciseOptions(detail).map(item => [item.id, item]))
    const resultData = detail?.task?.result_data || {}

    return toArray<ExerciseResultItem>(resultData.sport_list)
        .map((item, index) => {
            const option = optionMap.get(`${item?.sport_id || ''}`)
            const baseOption: ExerciseModeOption = {
                id: `${item?.sport_id || option?.id || index + 1}`,
                name: `${item?.sport_name || option?.name || ''}`.trim(),
                description: `${item?.sport_desc || option?.description || ''}`.trim(),
                image: `${item?.sport_image || option?.image || ''}`.trim(),
                caloriePerMinute: toNumber(item?.calorie_per_minute ?? option?.caloriePerMinute),
                type: `${item?.sport_type ?? option?.type ?? ''}`.trim(),
            }
            const duration = `${item?.duration ?? ''}`.trim()

            return buildExerciseFormItem(baseOption, true, duration)
        })
        .filter(item => item.name)
}

export const TaskDetailExercise = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        const loading = ref(true)
        const detail = ref<any>({})
        const exerciseSelectLoaded = ref(false)
        const state = reactive({
            isRetaking: false,
            timePickerVisible: false,
            selectPopupVisible: false,
            durationPopupVisible: false,
            exerciseLoading: false,
            timeValues: getCurrentTimeValues(),
            exerciseOptions: [] as ExerciseModeOption[],
            selectExerciseOptions: [] as ExerciseModeOption[],
            durationDraft: '',
            durationEditingId: '',
            formData: {
                punchTime: formatTimeValues(getCurrentTimeValues()),
                sportList: [] as ExerciseFormItem[],
                note: '',
            },
        })

        const isRecordedView = computed(() => detail.value?.task?.status === TASK_STATUS.COMPLETED && !state.isRetaking)
        const displayMeasureTime = computed(() => state.formData.punchTime.slice(0, 5))
        const selectedSportList = computed(() => state.formData.sportList.filter(item => item.selected && toNumber(item.duration) > 0))
        const totalDuration = computed(() => selectedSportList.value.reduce((sum, item) => sum + toNumber(item.duration), 0))
        const totalCalorie = computed(() => selectedSportList.value.reduce((sum, item) => sum + item.calorie, 0))
        const reviewData = computed(() => detail.value?.review?.data || detail.value?.review || {})
        const showGuide = computed(() => `${reviewData.value?.review_content || reviewData.value?.content || ''}`.trim().length > 0)
        const recordedTimeText = computed(() => {
            const value = `${detail.value?.task?.result_data?.punch_time || ''}`.trim()
            return value && dayjs(value).isValid() ? dayjs(value).format('YYYY-MM-DD HH:mm') : value
        })
        const guideTimeText = computed(() => {
            const value = `${reviewData.value?.review_time || reviewData.value?.updated_at || reviewData.value?.created_at || ''}`.trim()
            return value && dayjs(value).isValid() ? dayjs(value).format('YYYY-MM-DD HH:mm') : value
        })
        const recordedNote = computed(() => {
            const resultData = (detail.value?.task?.result_data || {}) as ExerciseResultData
            return `${resultData.remark || resultData.note || resultData.content || ''}`.trim()
        })

        const syncFormData = (currentDetail: any) => {
            const resultData = (currentDetail?.task?.result_data || {}) as ExerciseResultData
            const runtimeOptions = getRuntimeExerciseOptions(currentDetail)
            const resultItems = normalizeResultItems(currentDetail)
            const optionMap = new Map(resultItems.map(item => [item.id, item]))
            const mergedItems = runtimeOptions.map(item => optionMap.get(item.id) || buildExerciseFormItem(item))
            const extraItems = resultItems.filter(item => !mergedItems.some(option => option.id === item.id))

            state.formData.sportList = [...mergedItems, ...extraItems]
            state.formData.punchTime = resultData?.punch_time
                ? dayjs(resultData.punch_time).format('HH:mm:ss')
                : formatTimeValues(state.timeValues)
            state.formData.note = `${resultData.remark || resultData.note || resultData.content || ''}`.trim()
            state.timeValues = parseTimeValues(state.formData.punchTime)
        }

        const resetFormData = () => {
            state.timeValues = getCurrentTimeValues()
            state.formData.punchTime = formatTimeValues(state.timeValues)
            state.formData.sportList = state.exerciseOptions.map(item => buildExerciseFormItem(item))
            state.formData.note = ''
            state.durationDraft = ''
            state.durationEditingId = ''
        }

        const exerciseOptionsGet = async (currentDetail?: any) => {
            const runtimeOptions = getRuntimeExerciseOptions(currentDetail)
            state.exerciseOptions = runtimeOptions
        }

        const loadSelectExerciseOptions = async () => {
            if (state.exerciseLoading)
                return

            state.exerciseLoading = true
            try {
                const res = await getExerciseList({ status: 1, page_num: 1, page_size: 99999 })
                state.selectExerciseOptions = normalizeExerciseOptions(res?.data?.rows)
                exerciseSelectLoaded.value = true
            }
            catch {
                if (!exerciseSelectLoaded.value)
                    state.selectExerciseOptions = []
                showToast({ message: '运动方式加载失败，请稍后重试' })
            }
            finally {
                state.exerciseLoading = false
            }
        }

        const detailGet = async () => {
            loading.value = true
            try {
                const { data } = await getPlanDetail({ instance_id: `${routeQuery.instance_id || ''}` })
                detail.value = data
                state.isRetaking = false
                await exerciseOptionsGet(data)
                syncFormData(data)
            }
            finally {
                loading.value = false
            }
        }

        const upsertSport = (option: ExerciseModeOption) => {
            const currentIndex = state.formData.sportList.findIndex(item => item.id === option.id)
            if (currentIndex > -1)
                return currentIndex

            state.formData.sportList.unshift(buildExerciseFormItem(option))
            return 0
        }

        const openDurationPopup = (sportId: string) => {
            const current = state.formData.sportList.find(item => item.id === sportId)
            if (!current)
                return

            state.durationEditingId = sportId
            state.durationDraft = current.duration || ''
            state.durationPopupVisible = true
        }

        const openSelectPopup = () => {
            state.selectPopupVisible = true
            if (!exerciseSelectLoaded.value)
                loadSelectExerciseOptions()
        }

        const handleToggleSport = (sportId: string) => {
            const current = state.formData.sportList.find(item => item.id === sportId)
            if (!current)
                return

            if (current.selected) {
                current.selected = false
                return
            }

            if (toNumber(current.duration) > 0) {
                current.selected = true
                return
            }

            openDurationPopup(sportId)
        }

        const handleSelectExercise = (option: ExerciseModeOption) => {
            const index = upsertSport(option)
            state.selectPopupVisible = false
            handleToggleSport(state.formData.sportList[index].id)
        }

        const handleSaveDuration = () => {
            const duration = `${state.durationDraft || ''}`.replace(/\D/g, '')
            if (!duration || Number(duration) <= 0) {
                showToast({ message: '请输入运动时长' })
                return
            }

            const current = state.formData.sportList.find(item => item.id === state.durationEditingId)
            if (!current)
                return

            current.duration = duration
            current.calorie = Number((toNumber(duration) * current.caloriePerMinute).toFixed(1))
            current.selected = true
            state.durationPopupVisible = false
        }

        const handleSubmit = async () => {
            if (!selectedSportList.value.length) {
                showToast({ message: '请至少选择一项运动' })
                return
            }

            const sportValue = selectedSportList.value
                .map(item => `${item.name}${item.duration ? `(${item.duration}分钟)` : ''}`)
                .join(' / ')

            await confirmPlanDetail({
                instance_id: `${routeQuery.instance_id || ''}`,
                result_data: {
                    punch_time: dayjs().format(`YYYY-MM-DD ${state.formData.punchTime}`),
                    real_value: 'sport_value',
                    remark: state.formData.note.trim(),
                    sport_list: selectedSportList.value.map(item => ({
                        calorie: item.calorie,
                        duration: toNumber(item.duration),
                        sport_id: item.id,
                        sport_desc: item.description || null,
                        sport_name: item.name,
                        sport_type: item.type || null,
                        calorie_per_minute: item.caloriePerMinute,
                        sport_image: item.image || null,
                    })),
                    sport_value: sportValue,
                },
            })

            await showDialog({ title: '提示', message: '提交成功' })
            await detailGet()
        }

        const handleRetake = () => {
            state.isRetaking = true
            resetFormData()
        }

        onMounted(detailGet)

        return () => (
            <div class={bem()}>
                {
                    loading.value
                        ? (
                                <div class={bem('loading')}>
                                    <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                </div>
                            )
                        : (
                                <>
                                    <div class={bem('inner')}>
                                        {
                                            isRecordedView.value
                                                ? (
                                                        <>
                                                            <section class={bem('summaryCard')}>
                                                                <div class={bem('summaryHeader')}>
                                                                    <span class={bem('summaryTitle')}>今日运动情况</span>
                                                                </div>
                                                                <div class={bem('summaryBody')}>
                                                                    <div class={bem('summaryMetric')}>
                                                                        <div class={bem('summaryMetricValue')}>
                                                                            {totalDuration.value}
                                                                            <small>min</small>
                                                                        </div>
                                                                        <div class={bem('summaryMetricLabel')}>运动时长</div>
                                                                    </div>
                                                                    <div class={bem('summaryMetric')}>
                                                                        <div class={bem('summaryMetricValue')}>
                                                                            {formatDecimal(totalCalorie.value)}
                                                                            <small>kcal</small>
                                                                        </div>
                                                                        <div class={bem('summaryMetricLabel')}>消耗热量</div>
                                                                    </div>
                                                                </div>
                                                            </section>

                                                            <section class={bem('panelCard')}>
                                                                <div class={bem('panelHeader')}>
                                                                    <span class={bem('panelTitle', { record: true })}>运动项目</span>
                                                                    {recordedTimeText.value ? <span class={bem('panelTime')}>{recordedTimeText.value}</span> : null}
                                                                </div>
                                                                <div class={bem('recordBody')}>
                                                                    <div class={bem('recordList')}>
                                                                        {
                                                                            selectedSportList.value.map(item => (
                                                                                <div class={bem('recordItem')} key={item.id}>
                                                                                    <div class={bem('recordThumb')}>
                                                                                        <img class={bem('recordImage')} src={item.image || exercisePlaceholder} alt={item.name} />
                                                                                    </div>
                                                                                    <div class={bem('recordContent')}>
                                                                                        <div class={bem('recordTitle')}>{item.name}</div>
                                                                                        <div class={bem('recordMeta')}>
                                                                                            <span>{`运动时长：${item.duration || '-'}min`}</span>
                                                                                            <span class={bem('recordDivider')} />
                                                                                            <span>{`消耗热量：${formatDecimal(item.calorie)}kcal`}</span>
                                                                                        </div>
                                                                                        {
                                                                                            item.description
                                                                                                ? <div class={bem('recordDesc')}>{`${item.description}（每分钟消耗${formatDecimal(item.caloriePerMinute)}kcal）`}</div>
                                                                                                : null
                                                                                        }
                                                                                    </div>
                                                                                </div>
                                                                            ))
                                                                        }
                                                                    </div>

                                                                    <div class={bem('sectionTitle')}>
                                                                        <img class={bem('sectionIcon')} src={imageExplain} alt="笔记打卡" />
                                                                        <span>笔记打卡</span>
                                                                    </div>
                                                                    <div class={bem('recordDescription')}>{recordedNote.value || '-'}</div>
                                                                </div>
                                                            </section>

                                                            {
                                                                showGuide.value
                                                                    ? (
                                                                            <section class={bem('panelCard')}>
                                                                                <div class={bem('panelHeader')}>
                                                                                    <span class={bem('panelTitle', { guide: true })}>健康指导</span>
                                                                                    {guideTimeText.value ? <span class={bem('panelTime')}>{guideTimeText.value}</span> : null}
                                                                                </div>
                                                                                <div class={bem('guideIntro')}>
                                                                                    <img class={bem('guideAvatar')} src={imageDoctorAvatar} alt="医生头像" />
                                                                                    <div class={bem('guideMeta')}>
                                                                                        <div class={bem('guideAuthor')}>{reviewData.value?.operator_name || '个案管理师'}</div>
                                                                                        {
                                                                                            reviewData.value?.organization_name || reviewData.value?.org_name
                                                                                                ? <div class={bem('guideOrg')}>{reviewData.value?.organization_name || reviewData.value?.org_name}</div>
                                                                                                : null
                                                                                        }
                                                                                    </div>
                                                                                </div>
                                                                                <div class={bem('guideContent')}>
                                                                                    {
                                                                                        `${reviewData.value?.review_content || reviewData.value?.content || '-'}`
                                                                                            .split('\n')
                                                                                            .filter(Boolean)
                                                                                            .map((paragraph, index) => (
                                                                                                <p class={bem('guideParagraph')} key={`${paragraph}-${index}`}>{paragraph}</p>
                                                                                            ))
                                                                                    }
                                                                                </div>
                                                                            </section>
                                                                        )
                                                                    : null
                                                            }
                                                        </>
                                                    )
                                                : (
                                                        <section class={bem('exerciseCard')}>
                                                            <div class={bem('exerciseHeader')}>
                                                                <span class={bem('exerciseTitle')}>抗阻运动推荐</span>
                                                                <button class={bem('addExerciseButton')} type="button" onClick={openSelectPopup}>
                                                                    <img class={bem('addExerciseButtonIcon')} src={addFoodButtonIcon} alt="添加" />
                                                                    <span>添加</span>
                                                                </button>
                                                            </div>
                                                            <div class={bem('exerciseBody')}>
                                                                {
                                                                    state.formData.sportList.length
                                                                        ? (
                                                                                <div class={bem('exerciseList')}>
                                                                                    {
                                                                                        state.formData.sportList.map(item => (
                                                                                            <div class={bem('exerciseItem')} key={item.id}>
                                                                                                <div class={bem('exerciseThumb')}>
                                                                                                    <img class={bem('exerciseImage')} src={item.image || exercisePlaceholder} alt={item.name} />
                                                                                                </div>
                                                                                                <div class={bem('exerciseContent')}>
                                                                                                    <div class={bem('exerciseTitleRow')}>
                                                                                                        <span class={bem('exerciseName')}>{item.name}</span>
                                                                                                        <button class={bem('exerciseEdit')} type="button" onClick={() => openDurationPopup(item.id)}>
                                                                                                            <img class={bem('exerciseEditIcon')} src={imageEdit} alt="编辑时长" />
                                                                                                        </button>
                                                                                                    </div>
                                                                                                    <div class={bem('exerciseMeta')}>
                                                                                                        <span>{`运动时长：${item.duration ? `${item.duration}min` : '-'}`}</span>
                                                                                                        <span class={bem('exerciseDivider')} />
                                                                                                        <span>{`消耗热量：${item.duration ? `${formatDecimal(item.calorie)}kcal` : '-'}`}</span>
                                                                                                    </div>
                                                                                                </div>
                                                                                                <button class={bem('exerciseCheck', { active: item.selected })} type="button" onClick={() => handleToggleSport(item.id)}>
                                                                                                    {item.selected ? '✓' : ''}
                                                                                                </button>
                                                                                            </div>
                                                                                        ))
                                                                                    }
                                                                                </div>
                                                                            )
                                                                        : (
                                                                                <div class={bem('emptyState')}>
                                                                                    <img class={bem('emptyIcon')} src={exercisePlaceholder} alt="" />
                                                                                    <span>请选择运动方式</span>
                                                                                </div>
                                                                            )
                                                                }

                                                                <div class={bem('sectionTitle')}>
                                                                    <img class={bem('sectionIcon')} src={imageExplain} alt="笔记打卡" />
                                                                    <span>笔记打卡</span>
                                                                </div>
                                                                <textarea
                                                                    class={bem('textarea')}
                                                                    value={state.formData.note}
                                                                    placeholder="用文字记录您的运动内容"
                                                                    maxlength={200}
                                                                    onInput={(event) => {
                                                                        state.formData.note = (event.target as HTMLTextAreaElement).value
                                                                    }}
                                                                />
                                                            </div>
                                                        </section>
                                                    )
                                        }
                                    </div>

                                    {
                                        isRecordedView.value
                                            ? (
                                                    <div class={bem('footer')}>
                                                        <button class={bem('submitButton')} type="button" onClick={handleRetake}>重新打卡</button>
                                                    </div>
                                                )
                                            : (
                                                    <div class={bem('footer')}>
                                                        <button class={bem('timeButton')} type="button" onClick={() => (state.timePickerVisible = true)}>
                                                            <div class={bem('timeButtonContent')}>
                                                                <img class={bem('timeIcon')} src={imageClock} alt="" />
                                                                <span>{displayMeasureTime.value}</span>
                                                            </div>
                                                            <span class={bem('timeButtonArrow')} />
                                                        </button>
                                                        <button class={bem('submitButton')} type="button" onClick={handleSubmit}>提交</button>
                                                    </div>
                                                )
                                    }

                                    <GpmPopup show={state.selectPopupVisible} position="bottom" round onUpdate:show={show => (state.selectPopupVisible = show)}>
                                        <div class={bem('popup')}>
                                            <div class={bem('popupHeader')}>
                                                <span>选择运动方式</span>
                                                <button class={bem('popupClose')} type="button" onClick={() => (state.selectPopupVisible = false)}>×</button>
                                            </div>
                                            <div class={bem('popupList')}>
                                                {
                                                    state.exerciseLoading
                                                        ? (
                                                                <div class={bem('popupLoading')}>
                                                                    <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                                                </div>
                                                            )
                                                        : state.selectExerciseOptions.length
                                                            ? state.selectExerciseOptions.map(option => (
                                                                    <button class={bem('popupItem')} type="button" key={option.id} onClick={() => handleSelectExercise(option)}>
                                                                        <div class={bem('popupThumb')}>
                                                                            <img class={bem('popupImage')} src={option.image || exercisePlaceholder} alt={option.name} />
                                                                        </div>
                                                                        <div class={bem('popupContent')}>
                                                                            <div class={bem('popupTitle')}>{option.name}</div>
                                                                            {option.description ? <div class={bem('popupDesc')}>{option.description}</div> : null}
                                                                            <div class={bem('popupMeta')}>
                                                                                <span class={bem('popupMetaValue')}>{`每分钟消耗${formatDecimal(option.caloriePerMinute)}kcal`}</span>
                                                                            </div>
                                                                        </div>
                                                                        <span class={bem('popupRadio', { active: state.formData.sportList.some(item => item.id === option.id && item.selected) })}>✓</span>
                                                                    </button>
                                                                ))
                                                            : <div class={bem('popupEmpty')}>暂无运动方式</div>
                                                }
                                            </div>
                                        </div>
                                    </GpmPopup>

                                    <GpmPopup show={state.durationPopupVisible} position="bottom" round onUpdate:show={show => (state.durationPopupVisible = show)}>
                                        <div class={bem('popup')}>
                                            <div class={bem('popupHeader')}>
                                                <span>输入运动时长</span>
                                                <button class={bem('popupClose')} type="button" onClick={() => (state.durationPopupVisible = false)}>×</button>
                                            </div>
                                            <div class={bem('durationBox')}>
                                                <input
                                                    class={bem('durationInput')}
                                                    inputmode="numeric"
                                                    type="number"
                                                    step="1"
                                                    min="1"
                                                    value={state.durationDraft}
                                                    placeholder="请输入时长"
                                                    onInput={(event) => {
                                                        state.durationDraft = `${(event.target as HTMLInputElement).value || ''}`.replace(/\D/g, '')
                                                    }}
                                                />
                                                <span class={bem('durationUnit')}>min</span>
                                            </div>
                                            <GpmButton class={bem('popupSubmit')} type="primary" onClick={handleSaveDuration}>确定</GpmButton>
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
                                </>
                            )
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default TaskDetailExercise
