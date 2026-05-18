import type { GpmUploaderFileListItem } from '@src/components/UI'
import { GpmLoading, GpmPicker, GpmPopup } from '@src/components/UI'
import { router } from '@src/router'
import { showImagePreview } from '@src/utils'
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
import {
    BODY_FAT_DESCRIPTION_TEXT,
    BODY_FAT_RECORD_TITLE,
    BODY_FAT_TREND_TITLE,
    RANGE_PRESET_OPTIONS,
    WEIGHT_DESCRIPTION_TEXT,
    WEIGHT_RECORD_TITLE,
    WEIGHT_TREND_TITLE,
} from './constants.ts'
import { createMockRecognizeResult, formatTimeValues, getCurrentTimeValues, parseTimeValues } from './utils.ts'
import './styles.scss'

interface WeightResultData {
    punch_time?: string
    weight_value?: number | string
    body_fat_value?: number | string
}

type EditField = 'weight' | 'bodyFat'

const [name, bem] = createNamespace('TaskDetailWeight')

const componentProps = {} as const

const normalizeResultData = (resultData?: WeightResultData | null) => ({
    weight_value: `${resultData?.weight_value ?? ''}`.trim(),
    body_fat_value: `${resultData?.body_fat_value ?? ''}`.trim(),
    measure_time: resultData?.punch_time ? dayjs(resultData.punch_time).format('HH:mm:ss') : '',
})

export const TaskDetailWeight = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        const loading = ref(true)
        const detail = ref<any>({})
        const state = reactive({
            editVisible: false,
            timePickerVisible: false,
            rangePickerVisible: false,
            isRetaking: false,
            activeEditField: 'weight' as EditField,
            imageList: [] as GpmUploaderFileListItem[],
            timeValues: getCurrentTimeValues(),
            selectedRangePreset: '7',
            formData: {
                weight_value: '',
                body_fat_value: '',
                measure_time: formatTimeValues(getCurrentTimeValues()),
            },
            popupFormData: {
                weight_value: '',
                body_fat_value: '',
            },
        })

        const reviewData = computed(() => detail.value?.review?.data || null)
        const isRecordedView = computed(() => detail.value?.task?.status === TASK_STATUS.COMPLETED && !state.isRetaking)
        const reviewGuideText = computed(() => getReviewGuideText(detail.value?.review))
        const showGuide = computed(() => reviewGuideText.value.length > 0 && !hasReviewFeedbackContent(detail.value?.review))
        const currentImage = computed(() => state.imageList[0]?.url || state.imageList[0]?.content || '')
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
        const popupTitle = computed(() => state.activeEditField === 'weight' ? WEIGHT_RECORD_TITLE : BODY_FAT_RECORD_TITLE)
        const popupUnit = computed(() => state.activeEditField === 'weight' ? 'kg' : '%')
        const popupValue = computed(() => state.activeEditField === 'weight' ? state.popupFormData.weight_value : state.popupFormData.body_fat_value)

        const syncFormData = (data?: Partial<typeof state.formData>) => {
            state.formData.weight_value = data?.weight_value || ''
            state.formData.body_fat_value = data?.body_fat_value || ''
            state.formData.measure_time = data?.measure_time || formatTimeValues(state.timeValues)
            state.timeValues = parseTimeValues(state.formData.measure_time)
        }

        const resetFormData = () => {
            state.timeValues = getCurrentTimeValues()
            state.formData.weight_value = ''
            state.formData.body_fat_value = ''
            state.formData.measure_time = formatTimeValues(state.timeValues)
            state.popupFormData.weight_value = ''
            state.popupFormData.body_fat_value = ''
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

        const openEditPopup = (field: EditField) => {
            state.activeEditField = field
            state.popupFormData.weight_value = state.formData.weight_value
            state.popupFormData.body_fat_value = state.formData.body_fat_value
            state.editVisible = true
        }

        const handleSaveEdit = () => {
            state.formData.weight_value = state.popupFormData.weight_value.trim()
            state.formData.body_fat_value = state.popupFormData.body_fat_value.trim()
            state.editVisible = false
        }

        const handlePopupValueChange = (value: string) => {
            if (state.activeEditField === 'weight')
                state.popupFormData.weight_value = value
            else
                state.popupFormData.body_fat_value = value
        }

        const handleImageChange = (files: GpmUploaderFileListItem[]) => {
            state.imageList = files.slice(-1)
        }

        const handleImageRecognize = () => {
            const result = createMockRecognizeResult()
            state.formData.weight_value = result.weight_value
            state.formData.body_fat_value = result.body_fat_value
            showToast({ message: '已模拟识别体重体脂结果' })
        }

        const handleDeleteImage = () => {
            state.imageList = []
            state.formData.weight_value = ''
            state.formData.body_fat_value = ''
        }

        const handleSubmit = async () => {
            const weightValue = state.formData.weight_value.trim()
            const bodyFatValue = state.formData.body_fat_value.trim()
            const weightBodyFatValue = `${weightValue}/${bodyFatValue}`

            if (!weightValue || !bodyFatValue) {
                showToast({ message: '请填写体重值和体脂率值' })
                return
            }

            await confirmPlanDetail({
                instance_id: `${routeQuery.instance_id || ''}`,
                result_data: {
                    punch_time: dayjs().format(`YYYY-MM-DD ${state.formData.measure_time}`),
                    weight_value: Number(weightValue),
                    body_fat_value: Number(bodyFatValue),
                    weight_body_fat_value: weightBodyFatValue,
                    real_value: 'weight_body_fat_value',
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
                                                            weight={state.formData.weight_value}
                                                            bodyFat={state.formData.body_fat_value}
                                                            weightRecordTitle={WEIGHT_RECORD_TITLE}
                                                            bodyFatRecordTitle={BODY_FAT_RECORD_TITLE}
                                                            weightDescriptionText={WEIGHT_DESCRIPTION_TEXT}
                                                            bodyFatDescriptionText={BODY_FAT_DESCRIPTION_TEXT}
                                                            weightTrendTitle={WEIGHT_TREND_TITLE}
                                                            bodyFatTrendTitle={BODY_FAT_TREND_TITLE}
                                                            dateRangeText={selectedRangeOption.value.text}
                                                            showGuide={showGuide.value}
                                                            guideTimeText={guideTimeText.value}
                                                            guideAuthor={reviewData.value?.operator_name}
                                                            guideText={reviewGuideText.value}
                                                            requestParams={chartRequestParams.value}
                                                            onOpenRangePicker={() => (state.rangePickerVisible = true)}
                                                        />
                                                    )
                                                : (
                                                        <EditContent
                                                            imageList={state.imageList}
                                                            currentImage={currentImage.value}
                                                            weight={state.formData.weight_value}
                                                            bodyFat={state.formData.body_fat_value}
                                                            weightRecordTitle={WEIGHT_RECORD_TITLE}
                                                            bodyFatRecordTitle={BODY_FAT_RECORD_TITLE}
                                                            weightDescriptionText={WEIGHT_DESCRIPTION_TEXT}
                                                            bodyFatDescriptionText={BODY_FAT_DESCRIPTION_TEXT}
                                                            onImageChange={handleImageChange}
                                                            onImageRecognize={handleImageRecognize}
                                                            onPreviewImage={previewImage}
                                                            onDeleteImage={handleDeleteImage}
                                                            onOpenWeightEdit={() => openEditPopup('weight')}
                                                            onOpenBodyFatEdit={() => openEditPopup('bodyFat')}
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
                                        title={popupTitle.value}
                                        value={popupValue.value}
                                        unit={popupUnit.value}
                                        onValueChange={handlePopupValueChange}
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

export default TaskDetailWeight
