import type { GpmUploaderFileListItem } from '@src/components/UI'
import { GpmListSelect } from '@gupo-mobile/ui'
import { GpmButton, GpmLoading, GpmPicker, GpmPopup } from '@src/components/UI'
import { router } from '@src/router'
import { showImagePreview } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { dayjs } from '@src/utils/time.ts'
import { showToast } from '@src/utils/toast.ts'
import { EditContent } from '@src/views/Home/Detail/BloodGlucose/components/EditContent.tsx'
import { RecordedContent } from '@src/views/Home/Detail/BloodGlucose/components/RecordedContent.tsx'
import { TimePickerPopup } from '@src/views/Home/Detail/BloodGlucose/components/TimePickerPopup.tsx'
import { BLOOD_GLUCOSE_TYPE_OPTIONS, DESCRIPTION_TEXT, RANGE_PRESET_OPTIONS } from '@src/views/Home/Detail/BloodGlucose/constants.ts'
import { createMockRecognizeResult, formatTimeValues, getBloodGlucoseAlertState, getCurrentTimeValues, parseTimeValues } from '@src/views/Home/Detail/BloodGlucose/utils.ts'
import { confirmPlanDetail, getPlanDetail } from '@src/views/Home/Detail/Plan/server.ts'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import './styles.scss'

interface BloodGlucoseResultData {
    bg_value?: number | string
    punch_time?: string
}

const [name, bem] = createNamespace('TaskDetailBloodGlucose')

const componentProps = {} as const
const DEFAULT_TYPE_VALUE = 'all'
const hasValueObject = (value?: Record<string, any> | null) => Boolean(value && Object.keys(value).length)

const normalizeTypeValues = (values?: Array<string | number>) => {
    const current = Array.isArray(values) ? values.map(value => `${value}`) : []
    if (!current.length || current.includes(DEFAULT_TYPE_VALUE))
        return [DEFAULT_TYPE_VALUE]
    return BLOOD_GLUCOSE_TYPE_OPTIONS
        .map(item => item.value)
        .filter(value => value !== DEFAULT_TYPE_VALUE && current.includes(value))
}

const normalizeResultData = (resultData?: BloodGlucoseResultData | null) => ({
    blood_glucose: `${resultData?.bg_value ?? ''}`.trim(),
    measure_time: resultData?.punch_time ? dayjs(resultData.punch_time).format('HH:mm:ss') : '',
})

export const TaskDetailBloodGlucose = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        const loading = ref(true)
        const detail = ref<any>({})
        const state = reactive({
            editVisible: false,
            timePickerVisible: false,
            rangePickerVisible: false,
            typePickerVisible: false,
            isRetaking: false,
            imageList: [] as GpmUploaderFileListItem[],
            timeValues: getCurrentTimeValues(),
            selectedRangePreset: '7',
            selectedTypeValues: [DEFAULT_TYPE_VALUE] as string[],
            formData: {
                blood_glucose: '',
                measure_time: formatTimeValues(getCurrentTimeValues()),
            },
            popupFormData: {
                blood_glucose: '',
            },
        })

        const reviewData = computed(() => detail.value?.review?.data || null)
        const isRecordedView = computed(() => detail.value?.task?.status === TASK_STATUS.COMPLETED && !state.isRetaking)
        const showGuide = computed(() => hasValueObject(reviewData.value))
        const currentImage = computed(() => state.imageList[0]?.url || state.imageList[0]?.content || '')
        const displayMeasureTime = computed(() => state.formData.measure_time.slice(0, 5))
        const recordTitle = computed(() => `${routeQuery.task_name || detail.value?.task?.task_name || '血糖记录'}`)
        const bloodGlucoseAlertState = computed(() => getBloodGlucoseAlertState(state.formData.blood_glucose, recordTitle.value))
        const selectedRangeOption = computed(() => RANGE_PRESET_OPTIONS.find(item => item.value === state.selectedRangePreset) || RANGE_PRESET_OPTIONS[0])
        const selectedMetricOptions = computed(() => {
            if (state.selectedTypeValues.includes(DEFAULT_TYPE_VALUE))
                return BLOOD_GLUCOSE_TYPE_OPTIONS.filter(item => item.value !== DEFAULT_TYPE_VALUE)
            return BLOOD_GLUCOSE_TYPE_OPTIONS.filter(item => state.selectedTypeValues.includes(item.value))
        })
        const typeFilterText = computed(() => state.selectedTypeValues.includes(DEFAULT_TYPE_VALUE)
            ? '全部'
            : selectedMetricOptions.value.map(item => item.text).join('、'))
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

        const syncFormData = (data?: Partial<typeof state.formData>) => {
            state.formData.blood_glucose = data?.blood_glucose || ''
            state.formData.measure_time = data?.measure_time || formatTimeValues(state.timeValues)
            state.timeValues = parseTimeValues(state.formData.measure_time)
        }

        const resetFormData = () => {
            state.timeValues = getCurrentTimeValues()
            state.formData.blood_glucose = ''
            state.formData.measure_time = formatTimeValues(state.timeValues)
            state.popupFormData.blood_glucose = ''
            state.imageList = []
        }

        const detailGet = async () => {
            loading.value = true
            try {
                const { data } = await getPlanDetail({ instance_id: `${routeQuery.instance_id || ''}` })
                detail.value = data
                state.isRetaking = false
                syncFormData(isRecordedView.value ? normalizeResultData(data?.task?.result_data) : undefined)
            }
            finally {
                loading.value = false
            }
        }

        const openEditPopup = () => {
            state.popupFormData.blood_glucose = state.formData.blood_glucose
            state.editVisible = true
        }

        const handleSaveEdit = () => {
            state.formData.blood_glucose = state.popupFormData.blood_glucose.trim()
            state.editVisible = false
        }

        const handleImageChange = (files: GpmUploaderFileListItem[]) => {
            state.imageList = files.slice(-1)
        }

        const handleImageRecognize = () => {
            const result = createMockRecognizeResult()
            state.formData.blood_glucose = result.blood_glucose
            showToast({ message: '已模拟识别血糖结果' })
        }

        const handleDeleteImage = () => {
            state.imageList = []
            state.formData.blood_glucose = ''
        }

        const handleSubmit = async () => {
            const bloodGlucose = state.formData.blood_glucose.trim()

            if (!bloodGlucose) {
                showToast({ message: '请填写血糖值' })
                return
            }

            await confirmPlanDetail({
                instance_id: `${routeQuery.instance_id || ''}`,
                result_data: {
                    punch_time: dayjs().format(`YYYY-MM-DD ${state.formData.measure_time}`),
                    bg_value: Number(bloodGlucose),
                },
            })

            await showDialog({ title: '提示', message: '提交成功' })
            resetFormData()
            await detailGet()
        }

        const previewImage = () => {
            if (currentImage.value)
                showImagePreview([currentImage.value])
        }

        const handleRetake = () => {
            state.isRetaking = true
            resetFormData()
        }

        const handleRangeConfirm = ({ selectedValues }: { selectedValues?: Array<string | number> }) => {
            state.selectedRangePreset = `${selectedValues?.[0] || RANGE_PRESET_OPTIONS[0].value}`
            state.rangePickerVisible = false
        }

        const handleTypeConfirm = (values: Array<string | number>) => {
            state.selectedTypeValues = normalizeTypeValues(values)
            state.typePickerVisible = false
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
                                                            bloodGlucose={state.formData.blood_glucose}
                                                            recordTitle={recordTitle.value}
                                                            descriptionText={DESCRIPTION_TEXT}
                                                            showAlert={bloodGlucoseAlertState.value.hasAbnormal}
                                                            alertText={bloodGlucoseAlertState.value.alertText}
                                                            metricStatus={bloodGlucoseAlertState.value.metricStatus}
                                                            dateRangeText={selectedRangeOption.value.text}
                                                            typeFilterText={typeFilterText.value}
                                                            chartNames={selectedMetricOptions.value.map(item => item.text)}
                                                            chartTypes={selectedMetricOptions.value.map(item => item.value)}
                                                            showGuide={showGuide.value}
                                                            guideTimeText={guideTimeText.value}
                                                            guideAuthor={reviewData.value?.operator_name}
                                                            guideText={reviewData.value?.review_content}
                                                            requestParams={chartRequestParams.value}
                                                            onOpenRangePicker={() => (state.rangePickerVisible = true)}
                                                            onOpenTypePicker={() => (state.typePickerVisible = true)}
                                                        />
                                                    )
                                                : (
                                                        <EditContent
                                                            imageList={state.imageList}
                                                            currentImage={currentImage.value}
                                                            bloodGlucose={state.formData.blood_glucose}
                                                            recordTitle={recordTitle.value}
                                                            descriptionText={DESCRIPTION_TEXT}
                                                            onImageChange={handleImageChange}
                                                            onImageRecognize={handleImageRecognize}
                                                            onPreviewImage={previewImage}
                                                            onDeleteImage={handleDeleteImage}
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

                                    <GpmPopup show={state.editVisible} position="bottom" round onUpdate:show={show => (state.editVisible = show)}>
                                        <div class={bem('popup')}>
                                            <div class={bem('popupHeader')}>
                                                <span>{recordTitle.value}</span>
                                                <button class={bem('popupClose')} type="button" onClick={() => (state.editVisible = false)}>×</button>
                                            </div>
                                            <div class={bem('popupSingleField')}>
                                                <div class={bem('popupSingleInputWrap')}>
                                                    <input
                                                        class={bem('popupSingleInput')}
                                                        inputmode="decimal"
                                                        type="number"
                                                        step="0.1"
                                                        value={state.popupFormData.blood_glucose}
                                                        onInput={(event) => {
                                                            const nextValue = `${(event.target as HTMLInputElement).value || ''}`
                                                            state.popupFormData.blood_glucose = nextValue
                                                                .replace(/[^\d.]/g, '')
                                                                .replace(/\.(?=.*\.)/g, '')
                                                        }}
                                                    />
                                                    <span class={bem('popupSingleUnit')}>mmol/L</span>
                                                </div>
                                            </div>
                                            <GpmButton class={bem('popupSubmit')} type="primary" onClick={handleSaveEdit}>保存</GpmButton>
                                        </div>
                                    </GpmPopup>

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

                                    <GpmPopup show={state.typePickerVisible} position="bottom" round onUpdate:show={show => (state.typePickerVisible = show)}>
                                        <div class={bem('pickerPopup')}>
                                            <GpmListSelect
                                                title="选择血糖类型"
                                                multiple
                                                list={BLOOD_GLUCOSE_TYPE_OPTIONS.map(item => ({ text: item.text, value: item.value }))}
                                                defaultValue={state.selectedTypeValues}
                                                onConfirm={handleTypeConfirm}
                                                onCancel={() => (state.typePickerVisible = false)}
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

export default TaskDetailBloodGlucose
