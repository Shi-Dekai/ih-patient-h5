import type { IndicatorTrendItem } from '@src/components/IndicatorTrendsChart/server.ts'
import { GpmLoading, GpmPicker, GpmPopup } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { dayjs } from '@src/utils/time.ts'
import { showToast } from '@src/utils/toast.ts'
import { confirmPlanDetail, getPlanDetail } from '@src/views/Home/Detail/Plan/server.ts'
import { SingleValueEditPopup } from '@src/views/Home/Detail/shared/components/SingleValueEditPopup.tsx'
import { getReviewGuideText, hasReviewFeedbackContent } from '@src/views/Home/Detail/shared/utils/review.ts'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import { EditContent } from './components/EditContent.tsx'
import { RecordedContent } from './components/RecordedContent.tsx'
import { TimePickerPopup } from './components/TimePickerPopup.tsx'
import { RANGE_PRESET_OPTIONS, RECORD_TITLE } from './constants.ts'
import { createMetricStats, formatLatestTime, formatMetricNumber, formatTimeValues, getCurrentTimeValues, normalizeResultData, parseTimeValues, pickLatestMetricItem } from './utils.ts'
import './styles.scss'

const [name, bem] = createNamespace('TaskDetailPulseOximetry')

const componentProps = {} as const

export const TaskDetailPulseOximetry = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        const loading = ref(true)
        const detail = ref<any>({})
        const state = reactive({
            editVisible: false,
            timePickerVisible: false,
            rangePickerVisible: false,
            isRetaking: false,
            timeValues: getCurrentTimeValues(),
            selectedRangePreset: '7',
            formData: {
                value: '',
                measure_time: formatTimeValues(getCurrentTimeValues()),
            },
            popupFormData: {
                value: '',
            },
            trendData: [] as IndicatorTrendItem[][],
        })

        const reviewData = computed(() => detail.value?.review?.data || null)
        const isRecordedView = computed(() => detail.value?.task?.status === TASK_STATUS.COMPLETED && !state.isRetaking)
        const reviewGuideText = computed(() => getReviewGuideText(detail.value?.review))
        const showGuide = computed(() => reviewGuideText.value.length > 0 && !hasReviewFeedbackContent(detail.value?.review))
        const displayMeasureTime = computed(() => state.formData.measure_time.slice(0, 5))
        const selectedRangeOption = computed(() => RANGE_PRESET_OPTIONS.find(item => item.value === state.selectedRangePreset) || RANGE_PRESET_OPTIONS[0])
        const chartRequestParams = computed(() => ({
            instance_id: `${routeQuery.instance_id || ''}`,
            date_range: [
                dayjs().subtract(Number(state.selectedRangePreset) - 1, 'day').format('YYYY-MM-DD'),
                dayjs().format('YYYY-MM-DD'),
            ],
        }))
        const guideTimeText = computed(() =>
            detail.value?.review?.review_time
            || detail.value?.review?.updated_at
            || detail.value?.review?.created_at
            || '',
        )
        const latestMetric = computed(() => pickLatestMetricItem(state.trendData))
        const latestMetricValue = computed(() => formatMetricNumber(latestMetric.value?.value) || state.formData.value)
        const latestTimeText = computed(() => formatLatestTime(latestMetric.value?.date || detail.value?.task?.result_data?.punch_time))
        const metricStats = computed(() => createMetricStats(state.trendData))
        const taskName = computed(() => `${routeQuery.task_name || detail.value?.task?.task_name || detail.value?.task?.name || RECORD_TITLE}`)
        const taskRemark = computed(() => `${routeQuery.remark || detail.value?.task?.remark || ''}`)

        const syncFormData = (data?: Partial<typeof state.formData>) => {
            state.formData.value = data?.value || ''
            state.formData.measure_time = data?.measure_time || formatTimeValues(state.timeValues)
            state.timeValues = parseTimeValues(state.formData.measure_time)
        }

        const resetFormData = () => {
            state.timeValues = getCurrentTimeValues()
            state.formData.value = ''
            state.formData.measure_time = formatTimeValues(state.timeValues)
            state.popupFormData.value = ''
        }

        const detailGet = async () => {
            loading.value = true
            const { data } = await getPlanDetail({ instance_id: `${routeQuery.instance_id || ''}` })
            detail.value = data
            state.isRetaking = false
            syncFormData(isRecordedView.value ? normalizeResultData(data?.task?.result_data) : undefined)
            loading.value = false
        }

        const openEditPopup = () => {
            state.popupFormData.value = state.formData.value
            state.editVisible = true
        }

        const handleSaveEdit = () => {
            state.formData.value = state.popupFormData.value.trim()
            state.editVisible = false
        }

        const handleSubmit = async () => {
            const value = state.formData.value.trim()

            if (!value) {
                showToast({ message: '请填写脉搏血氧饱和度' })
                return
            }

            await confirmPlanDetail({
                instance_id: `${routeQuery.instance_id || ''}`,
                result_data: {
                    punch_time: dayjs().format(`YYYY-MM-DD ${state.formData.measure_time}`),
                    value: Number(value),
                },
            })

            await showDialog({ title: '提示', message: '提交成功' })
            resetFormData()
            await detailGet()
        }

        const handleRetake = () => {
            state.isRetaking = true
            resetFormData()
        }

        const handleRangeConfirm = ({ selectedValues }: { selectedValues?: Array<string | number> }) => {
            state.selectedRangePreset = `${selectedValues?.[0] || RANGE_PRESET_OPTIONS[0].value}`
            state.rangePickerVisible = false
        }

        const handleTrendDataChange = (data: IndicatorTrendItem[][]) => {
            state.trendData = data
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
                                    <section class={bem('section')}>
                                        {
                                            isRecordedView.value
                                                ? (
                                                        <RecordedContent
                                                            value={latestMetricValue.value}
                                                            latestTimeText={latestTimeText.value}
                                                            dateRangeText={selectedRangeOption.value.text}
                                                            stats={metricStats.value}
                                                            showGuide={showGuide.value}
                                                            guideTimeText={guideTimeText.value}
                                                            guideAuthor={reviewData.value?.operator_name}
                                                            guideText={reviewGuideText.value}
                                                            requestParams={chartRequestParams.value}
                                                            onOpenRangePicker={() => (state.rangePickerVisible = true)}
                                                            onTrendDataChange={handleTrendDataChange}
                                                        />
                                                    )
                                                : (
                                                        <EditContent
                                                            value={state.formData.value}
                                                            taskName={taskName.value}
                                                            taskRemark={taskRemark.value}
                                                            onOpenEditPopup={openEditPopup}
                                                        />
                                                    )
                                        }
                                    </section>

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
                                                            <div>
                                                                <IconCustom icon="task/blood-time" style="margin-right: 8px" size={19} />
                                                                <span>{displayMeasureTime.value}</span>
                                                            </div>
                                                            <span class={bem('timeButtonArrow')} />
                                                        </button>
                                                        <button class={bem('submitButton')} type="button" onClick={handleSubmit}>提交</button>
                                                    </div>
                                                )
                                    }

                                    <SingleValueEditPopup
                                        bem={bem}
                                        show={state.editVisible}
                                        title={RECORD_TITLE}
                                        value={state.popupFormData.value}
                                        unit="%"
                                        step="0.01"
                                        onValueChange={value => (state.popupFormData.value = value)}
                                        onClose={() => (state.editVisible = false)}
                                        onSubmit={handleSaveEdit}
                                    />

                                    <GpmPopup show={state.rangePickerVisible} position="bottom" round onUpdate:show={show => (state.rangePickerVisible = show)}>
                                        <div class={bem('pickerPopup')}>
                                            <GpmPicker
                                                title="选择时间范围"
                                                show-toolbar
                                                columns={[RANGE_PRESET_OPTIONS.map(item => ({ text: item.text, value: item.value }))]}
                                                modelValue={[state.selectedRangePreset]}
                                                onConfirm={handleRangeConfirm}
                                                onCancel={() => (state.rangePickerVisible = false)}
                                            />
                                        </div>
                                    </GpmPopup>

                                    <TimePickerPopup
                                        show={state.timePickerVisible}
                                        modelValue={state.timeValues}
                                        onClose={() => (state.timePickerVisible = false)}
                                        onConfirm={(value) => {
                                            state.timeValues = value
                                            state.formData.measure_time = formatTimeValues(value)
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

export default TaskDetailPulseOximetry
