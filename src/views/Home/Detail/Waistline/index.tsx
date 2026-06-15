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
import { getRecognizeUploadFile, pickRecognizeValue, recognizePunchImage } from '@src/views/Home/Detail/shared/utils/aiRecognize.ts'
import { getReviewGuideText, hasReviewFeedbackContent } from '@src/views/Home/Detail/shared/utils/review.ts'
import { EditContent } from '@src/views/Home/Detail/Waistline/components/EditContent.tsx'
import { RecordedContent } from '@src/views/Home/Detail/Waistline/components/RecordedContent.tsx'
import { TimePickerPopup } from '@src/views/Home/Detail/Waistline/components/TimePickerPopup.tsx'
import { DESCRIPTION_TEXT, RANGE_PRESET_OPTIONS, RECORD_TITLE, TREND_TITLE } from '@src/views/Home/Detail/Waistline/constants.ts'
import { formatTimeValues, getCurrentTimeValues, parseTimeValues } from '@src/views/Home/Detail/Waistline/utils.ts'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import './styles.scss'

interface WaistlineResultData {
    value?: number | string
    punch_time?: string
}

const [name, bem] = createNamespace('TaskDetailWaistline')

const componentProps = {} as const
const RECOGNIZE_FUNC = '腰围拍照打卡识别'
const RECOGNIZE_TEXT = '请识别图片中的腰围测量结果，只返回JSON字符串，不要返回解释、Markdown或单位。JSON字段固定为：{"waistline_value":"腰围数值","value":"腰围数值"}。无法识别返回空字符串，数值只保留数字和小数点，单位为cm。'

const normalizeResultData = (resultData?: WaistlineResultData | null) => ({
    waistline_value: `${resultData?.value ?? ''}`.trim(),
    measure_time: resultData?.punch_time ? dayjs(resultData.punch_time).format('HH:mm:ss') : '',
})

export const TaskDetailWaistline = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        const loading = ref(true)
        const detail = ref<any>({})
        const state = reactive({
            editVisible: false,
            timePickerVisible: false,
            rangePickerVisible: false,
            isRetaking: false,
            imageList: [] as GpmUploaderFileListItem[],
            timeValues: getCurrentTimeValues(),
            selectedRangePreset: '7',
            formData: {
                waistline_value: '',
                measure_time: formatTimeValues(getCurrentTimeValues()),
            },
            popupFormData: {
                waistline_value: '',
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

        const syncFormData = (data?: Partial<typeof state.formData>) => {
            state.formData.waistline_value = data?.waistline_value || ''
            state.formData.measure_time = data?.measure_time || formatTimeValues(state.timeValues)
            state.timeValues = parseTimeValues(state.formData.measure_time)
        }

        const resetFormData = () => {
            state.timeValues = getCurrentTimeValues()
            state.formData.waistline_value = ''
            state.formData.measure_time = formatTimeValues(state.timeValues)
            state.popupFormData.waistline_value = ''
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

        const openEditPopup = () => {
            state.popupFormData.waistline_value = state.formData.waistline_value
            state.editVisible = true
        }

        const handleSaveEdit = () => {
            state.formData.waistline_value = state.popupFormData.waistline_value.trim()
            state.editVisible = false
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

            const waistline = pickRecognizeValue(result, ['waistline_value', 'value', 'waistline'])
            if (!waistline) {
                showFailToast({ message: '未识别到腰围结果，请手动填写' })
                return
            }

            state.formData.waistline_value = waistline
            showToast({ message: '已识别腰围结果' })
        }

        const handleDeleteImage = () => {
            state.imageList = []
            state.formData.waistline_value = ''
        }

        const handleSubmit = async () => {
            const waistline = state.formData.waistline_value.trim()

            if (!waistline) {
                showToast({ message: '请填写腰围值' })
                return
            }

            await confirmPlanDetail({
                instance_id: `${routeQuery.instance_id || ''}`,
                result_data: {
                    punch_time: dayjs().format(`YYYY-MM-DD ${state.formData.measure_time}`),
                    real_value: Number(waistline),
                    value: Number(waistline),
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
                                                            waistline={state.formData.waistline_value}
                                                            recordTitle={RECORD_TITLE}
                                                            descriptionText={DESCRIPTION_TEXT}
                                                            dateRangeText={selectedRangeOption.value.text}
                                                            trendTitle={TREND_TITLE}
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
                                                            waistline={state.formData.waistline_value}
                                                            recordTitle={RECORD_TITLE}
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

                                    <SingleValueEditPopup
                                        bem={bem}
                                        show={state.editVisible}
                                        title={RECORD_TITLE}
                                        value={state.popupFormData.waistline_value}
                                        unit="cm"
                                        onValueChange={value => (state.popupFormData.waistline_value = value)}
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

export default TaskDetailWaistline
