import type { GpmUploaderFileListItem } from '@src/components/UI'
import type { BloodPressureRecordData } from '@src/views/Home/Detail/BloodPressure/server.ts'
import type { PickerDateValue } from '@src/views/Home/Detail/BloodPressure/utils.ts'
import { GpmButton, GpmDatePicker, GpmLoading, GpmPickerGroup, GpmPopup } from '@src/components/UI'
import { router } from '@src/router'
import { showImagePreview } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { dayjs } from '@src/utils/time.ts'
import { showToast } from '@src/utils/toast.ts'
import { EditContent } from '@src/views/Home/Detail/BloodPressure/components/EditContent.tsx'
import { RecordedContent } from '@src/views/Home/Detail/BloodPressure/components/RecordedContent.tsx'
import { TimePickerPopup } from '@src/views/Home/Detail/BloodPressure/components/TimePickerPopup.tsx'
import { DESCRIPTION_TEXT } from '@src/views/Home/Detail/BloodPressure/constants.ts'
import { getBloodPressureRecord, submitBloodPressureRecord } from '@src/views/Home/Detail/BloodPressure/server.ts'
import {
    createMockRecognizeResult,
    createPickerValue,
    createTrendSource,
    formatPickerValue,
    formatTimeValues,
    getCurrentTimeValues,
    parseTimeValues,
} from '@src/views/Home/Detail/BloodPressure/utils.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('TaskDetailBloodPressure')

const componentProps = {} as const

export const TaskDetailBloodPressure = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        const loading = ref(true)
        const record = ref<BloodPressureRecordData | null>(null)
        const state = reactive({
            editVisible: false,
            timePickerVisible: false,
            rangePickerVisible: false,
            isRetaking: false,
            imageList: [] as GpmUploaderFileListItem[],
            timeValues: getCurrentTimeValues(),
            range: {
                startDate: createPickerValue(dayjs().subtract(29, 'day')),
                endDate: createPickerValue(dayjs()),
            },
            formData: {
                systolic_pressure: '',
                diastolic_pressure: '',
                measure_time: formatTimeValues(getCurrentTimeValues()),
            },
            popupFormData: {
                systolic_pressure: '',
                diastolic_pressure: '',
            },
        })

        const isRecordedView = computed(() => Boolean(record.value) && !state.isRetaking)
        const currentImage = computed(() => state.imageList[0]?.url || state.imageList[0]?.content || '')
        const displayMeasureTime = computed(() => state.formData.measure_time.slice(0, 5))
        const dateRangeText = computed(() => {
            const start = formatPickerValue(state.range.startDate)
            const end = formatPickerValue(state.range.endDate)
            return start && end ? `${start} ~ ${end}` : '请选择日期范围'
        })
        const rangeEndMinDate = computed(() => new Date(state.range.startDate[0], state.range.startDate[1] - 1, state.range.startDate[2]))
        const guideTimeText = computed(() => dayjs().format('YYYY-MM-DD HH:mm'))
        const trendSource = computed(() => createTrendSource(record.value || undefined))
        const filteredChartData = computed(() => {
            if (!isRecordedView.value) {
                return [] as Array<Array<{ value: number, date: string, tag?: string }>>
            }

            const start = dayjs(formatPickerValue(state.range.startDate)).startOf('day')
            const end = dayjs(formatPickerValue(state.range.endDate)).endOf('day')
            const list = trendSource.value.filter(item => dayjs(item.fullDate).isBetween(start, end, 'day', '[]'))

            return [
                list.map(item => ({
                    value: item.systolic,
                    date: dayjs(item.fullDate).format('MM-DD'),
                    tag: item.tag,
                })),
                list.map(item => ({
                    value: item.diastolic,
                    date: dayjs(item.fullDate).format('MM-DD'),
                    tag: item.tag,
                })),
            ]
        })

        const syncFormData = (data?: Partial<BloodPressureRecordData>) => {
            state.formData.systolic_pressure = data?.systolic_pressure || ''
            state.formData.diastolic_pressure = data?.diastolic_pressure || ''
            state.formData.measure_time = data?.measure_time || formatTimeValues(state.timeValues)
            state.timeValues = parseTimeValues(state.formData.measure_time)
        }

        const resetFormData = () => {
            state.timeValues = getCurrentTimeValues()
            state.formData.systolic_pressure = ''
            state.formData.diastolic_pressure = ''
            state.formData.measure_time = formatTimeValues(state.timeValues)
            state.popupFormData.systolic_pressure = ''
            state.popupFormData.diastolic_pressure = ''
        }

        const detailGet = async () => {
            loading.value = true
            const { data } = await getBloodPressureRecord({
                taskId: `${routeQuery.instance_id || ''}`,
                status: routeQuery.status,
                mockResult: routeQuery.mockResult,
            })
            record.value = data
            state.isRetaking = false
            syncFormData(data || undefined)
            state.imageList = data?.image_url ? [{ url: data.image_url }] : []
            loading.value = false
        }

        const openEditPopup = () => {
            state.popupFormData.systolic_pressure = state.formData.systolic_pressure
            state.popupFormData.diastolic_pressure = state.formData.diastolic_pressure
            state.editVisible = true
        }

        const handleSaveEdit = () => {
            state.formData.systolic_pressure = state.popupFormData.systolic_pressure.trim()
            state.formData.diastolic_pressure = state.popupFormData.diastolic_pressure.trim()
            state.editVisible = false
        }

        const handleImageChange = (files: GpmUploaderFileListItem[]) => {
            state.imageList = files.slice(-1)
        }

        const handleImageRecognize = () => {
            const result = createMockRecognizeResult()
            state.formData.systolic_pressure = result.systolic_pressure
            state.formData.diastolic_pressure = result.diastolic_pressure
            showToast({ message: '已模拟识别血压结果' })
        }

        const handleDeleteImage = () => {
            state.imageList = []
            if (!isRecordedView.value) {
                state.formData.systolic_pressure = ''
                state.formData.diastolic_pressure = ''
            }
        }

        const handleSubmit = async () => {
            if (!state.formData.systolic_pressure || !state.formData.diastolic_pressure) {
                showToast({ message: '请填写收缩压和舒张压' })
                return
            }

            const payload: BloodPressureRecordData = {
                task_id: `${routeQuery.instance_id || ''}`,
                systolic_pressure: state.formData.systolic_pressure,
                diastolic_pressure: state.formData.diastolic_pressure,
                measure_time: state.formData.measure_time,
                image_url: currentImage.value || undefined,
            }

            const { data } = await submitBloodPressureRecord(payload)
            record.value = data
            state.isRetaking = false
            await showDialog({ title: '提示', message: '提交成功' })
        }

        const handleRetake = () => {
            state.isRetaking = true
            record.value = null
            state.imageList = []
            resetFormData()
        }

        const handleConfirmRange = () => {
            const start = dayjs(formatPickerValue(state.range.startDate))
            const end = dayjs(formatPickerValue(state.range.endDate))

            if (end.isBefore(start)) {
                state.range.endDate = [...state.range.startDate] as PickerDateValue
            }

            state.rangePickerVisible = false
        }

        const previewImage = () => {
            if (currentImage.value)
                showImagePreview([currentImage.value])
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
                                                            systolicPressure={state.formData.systolic_pressure}
                                                            diastolicPressure={state.formData.diastolic_pressure}
                                                            descriptionText={DESCRIPTION_TEXT}
                                                            dateRangeText={dateRangeText.value}
                                                            guideTimeText={guideTimeText.value}
                                                            chartData={filteredChartData.value}
                                                            onOpenRangePicker={() => (state.rangePickerVisible = true)}
                                                        />
                                                    )
                                                : (
                                                        <EditContent
                                                            imageList={state.imageList}
                                                            currentImage={currentImage.value}
                                                            systolicPressure={state.formData.systolic_pressure}
                                                            diastolicPressure={state.formData.diastolic_pressure}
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

                                    <div class={bem('footer')}>
                                        {
                                            isRecordedView.value
                                                ? <button class={bem('submitButton')} type="button" onClick={handleRetake}>重新打卡</button>
                                                : (
                                                        <>
                                                            <button class={bem('timeButton')} type="button" onClick={() => (state.timePickerVisible = true)}>
                                                                <div>
                                                                    <IconCustom icon="task/blood-time" style="margin-right: 8px" size={19} />
                                                                    <span>{displayMeasureTime.value}</span>
                                                                </div>
                                                                <span class={bem('timeButtonArrow')} />
                                                            </button>
                                                            <button class={bem('submitButton')} type="button" onClick={handleSubmit}>提交</button>
                                                        </>
                                                    )
                                        }
                                    </div>

                                    <GpmPopup show={state.editVisible} position="bottom" round onUpdate:show={show => (state.editVisible = show)}>
                                        <div class={bem('popup')}>
                                            <div class={bem('popupHeader')}>
                                                <span>血压记录</span>
                                                <button class={bem('popupClose')} type="button" onClick={() => (state.editVisible = false)}>×</button>
                                            </div>
                                            <div class={bem('popupGrid')}>
                                                <div class={bem('popupValueCard')}>
                                                    <div class={bem('popupValueLabel')}>收缩压（高压）</div>
                                                    <div class={bem('popupValueInputWrap')}>
                                                        <input
                                                            class={bem('popupValueInput')}
                                                            inputmode="numeric"
                                                            type="number"
                                                            value={state.popupFormData.systolic_pressure}
                                                            onInput={event => state.popupFormData.systolic_pressure = `${(event.target as HTMLInputElement).value || ''}`.replace(/\D/g, '')}
                                                        />
                                                        <span class={bem('popupValueUnit')}>mmHg</span>
                                                    </div>
                                                </div>
                                                <div class={bem('popupValueCard')}>
                                                    <div class={bem('popupValueLabel')}>舒张压（低压）</div>
                                                    <div class={bem('popupValueInputWrap')}>
                                                        <input
                                                            class={bem('popupValueInput')}
                                                            inputmode="numeric"
                                                            type="number"
                                                            value={state.popupFormData.diastolic_pressure}
                                                            onInput={event => state.popupFormData.diastolic_pressure = `${(event.target as HTMLInputElement).value || ''}`.replace(/\D/g, '')}
                                                        />
                                                        <span class={bem('popupValueUnit')}>mmHg</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div class={bem('popupTip')}>
                                                <div class={bem('popupTipTitle')}>温馨提示</div>
                                                <div>收缩压（高压）输入范围：40-220mmHg</div>
                                                <div>舒张压（低压）输入范围：40-120mmHg</div>
                                            </div>
                                            <GpmButton class={bem('popupSubmit')} type="primary" onClick={handleSaveEdit}>保存</GpmButton>
                                        </div>
                                    </GpmPopup>

                                    <GpmPopup show={state.rangePickerVisible} position="bottom" round onUpdate:show={show => (state.rangePickerVisible = show)}>
                                        <GpmPickerGroup
                                            title="选择时间范围"
                                            tabs={['开始时间', '结束时间']}
                                            next-step-text="下一步"
                                            onConfirm={handleConfirmRange}
                                            onCancel={() => (state.rangePickerVisible = false)}
                                        >
                                            <GpmDatePicker v-model={state.range.startDate} />
                                            <GpmDatePicker v-model={state.range.endDate} minDate={rangeEndMinDate.value} />
                                        </GpmPickerGroup>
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

export default TaskDetailBloodPressure
