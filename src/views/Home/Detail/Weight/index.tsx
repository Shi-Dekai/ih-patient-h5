import type { GpmUploaderFileListItem } from '@src/components/UI'
import type { RecognizeUploadItem } from '@src/views/Home/Detail/shared/utils/aiRecognize.ts'
import { GpmLoading, GpmPicker, GpmPopup } from '@src/components/UI'
import { router } from '@src/router'
import { showImagePreview } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { dayjs } from '@src/utils/time.ts'
import { showFailToast, showToast } from '@src/utils/toast.ts'
import { confirmPlanDetail, getPlanDetail } from '@src/views/Home/Detail/Plan/server.ts'
import { SingleValueEditPopup } from '@src/views/Home/Detail/shared/components/SingleValueEditPopup.tsx'
import { getRecognizeUploadFile, normalizeRecognizeValue, pickRecognizeValue, recognizePunchImage } from '@src/views/Home/Detail/shared/utils/aiRecognize.ts'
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
import { formatTimeValues, getCurrentTimeValues, parseTimeValues } from './utils.ts'
import './styles.scss'

interface WeightResultData {
    punch_time?: string
    weight_value?: number | string
    fat_rate_value?: number | string
}

type EditField = 'weight' | 'bodyFat'

const [name, bem] = createNamespace('TaskDetailWeight')

const componentProps = {} as const
const RECOGNIZE_FUNC = '体重体脂拍照打卡识别'
const RECOGNIZE_TEXT = '请识别图片中的体重体脂测量结果，只返回JSON字符串，不要返回解释、Markdown或单位。JSON字段固定为：{"weight_value":"体重数值","fat_rate_value":"体脂率数值","weight_fat_rate_value":"体重/体脂率"}。无法识别的字段返回空字符串，数值只保留数字和小数点，体重单位为kg，体脂率单位为%。'

const normalizeResultData = (resultData?: WeightResultData | null) => ({
    weight_value: `${resultData?.weight_value ?? ''}`.trim(),
    fat_rate_value: `${resultData?.fat_rate_value ?? ''}`.trim(),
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
                fat_rate_value: '',
                measure_time: formatTimeValues(getCurrentTimeValues()),
            },
            popupFormData: {
                weight_value: '',
                fat_rate_value: '',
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
        const popupValue = computed(() => state.activeEditField === 'weight' ? state.popupFormData.weight_value : state.popupFormData.fat_rate_value)

        const syncFormData = (data?: Partial<typeof state.formData>) => {
            state.formData.weight_value = data?.weight_value || ''
            state.formData.fat_rate_value = data?.fat_rate_value || ''
            state.formData.measure_time = data?.measure_time || formatTimeValues(state.timeValues)
            state.timeValues = parseTimeValues(state.formData.measure_time)
        }

        const resetFormData = () => {
            state.timeValues = getCurrentTimeValues()
            state.formData.weight_value = ''
            state.formData.fat_rate_value = ''
            state.formData.measure_time = formatTimeValues(state.timeValues)
            state.popupFormData.weight_value = ''
            state.popupFormData.fat_rate_value = ''
            state.imageList = []
        }

        const detailGet = async () => {
            loading.value = true
            const { data } = await getPlanDetail({ instance_id: `${routeQuery.instance_id || ''}` })
            detail.value = data
            state.isRetaking = false
            syncFormData(isRecordedView.value ? normalizeResultData(data?.task?.result_data) : undefined)
            loading.value = false
        }

        const openEditPopup = (field: EditField) => {
            state.activeEditField = field
            state.popupFormData.weight_value = state.formData.weight_value
            state.popupFormData.fat_rate_value = state.formData.fat_rate_value
            state.editVisible = true
        }

        const handleSaveEdit = () => {
            state.formData.weight_value = state.popupFormData.weight_value.trim()
            state.formData.fat_rate_value = state.popupFormData.fat_rate_value.trim()
            state.editVisible = false
        }

        const handlePopupValueChange = (value: string) => {
            if (state.activeEditField === 'weight')
                state.popupFormData.weight_value = value
            else
                state.popupFormData.fat_rate_value = value
        }

        const handleImageChange = (files: GpmUploaderFileListItem[]) => {
            state.imageList = files.slice(-1)
        }

        const handleImageRecognize = async (uploadItem?: RecognizeUploadItem) => {
            const result = await recognizePunchImage({
                file: getRecognizeUploadFile(uploadItem, state.imageList),
                func: RECOGNIZE_FUNC,
                text: RECOGNIZE_TEXT,
            })
            if (!result)
                return

            const [combinedWeight = '', combinedBodyFat = ''] = `${result.weight_fat_rate_value || ''}`.split('/')
            const weightValue = pickRecognizeValue(result, ['weight_value', 'weight']) || normalizeRecognizeValue(combinedWeight)
            const bodyFatValue = pickRecognizeValue(result, ['fat_rate_value', 'bfp', 'body_fat', 'bodyFat']) || normalizeRecognizeValue(combinedBodyFat)
            if (!weightValue && !bodyFatValue) {
                showFailToast({ message: '未识别到体重体脂结果，请手动填写' })
                return
            }

            state.formData.weight_value = weightValue
            state.formData.fat_rate_value = bodyFatValue
            showToast({ message: '已识别体重体脂结果' })
        }

        const handleDeleteImage = () => {
            state.imageList = []
            state.formData.weight_value = ''
            state.formData.fat_rate_value = ''
        }

        const handleSubmit = async () => {
            const weightValue = state.formData.weight_value.trim()
            const bodyFatValue = state.formData.fat_rate_value.trim()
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
                    fat_rate_value: Number(bodyFatValue),
                    weight_fat_rate_value: weightBodyFatValue,
                    real_value: weightBodyFatValue,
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
                                                            bodyFat={state.formData.fat_rate_value}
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
                                                            bodyFat={state.formData.fat_rate_value}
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
