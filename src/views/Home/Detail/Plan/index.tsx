import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton, GpmTitle } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import {
    GpmButton,
    GpmCellGroup,
    GpmCheckbox,
    GpmCheckboxGroup,
    GpmDatePicker,
    GpmEmpty,
    GpmField,
    GpmPickerGroup,
    GpmRadio,
    GpmRadioGroup,
    GpmTab,
    GpmTabs,
    GpmTimePicker,
    GpmUploader,
} from '@src/components/UI'
import { showPopupCustom } from '@src/hooks/usePopup/functionCall.tsx'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { ErrorToast } from '@src/utils/error.ts'
import { formatTime } from '@src/utils/time.ts'
import { closeToast, showLoadingToast, showOverlayLoadingToast, showToast } from '@src/utils/toast.ts'
import { confirmPlanDetail, getPlanDetail, uploadFile } from '@src/views/Home/Detail/Plan/server.ts'
import { CLOSE_REASON, COMPONENT_TYPE, TASK_STATUS } from '@src/views/Home/dict.ts'
import { IconCaretUpFilled, IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('TaskDetailPlan')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const TaskDetailPlan = defineComponent(
    (props: ComponentProps) => {
        const routeQuery = router.currentRoute.value.query
        const isPending = computed(() => [TASK_STATUS.PENDING, TASK_STATUS.TIMEOUT].includes(Number(routeQuery.status)))
        const formData = reactive({
            review_items: [],
            nursing_items: [],
            nursing_record: '',
            nursing_images: [],
            revisit_result: '',
            actual_recommend_dept: '',
            treatment_items: [],
            treatment_record: '',
            treatment_images: [],
            remarks: '',
            TIME: [],
            ITEMS: [],
            FILES: [],
            IMAGES: [],
            ARCHIVE: {
                temperature: null,
                pulse: null,
                respiratory_rate: null,
                systolic_pressure: null,
                diastolic_pressure: null,
            },
        })
        const detail = ref({})
        const detailGet = async () => {
            showOverlayLoadingToast()
            const { data } = await getPlanDetail(routeQuery)
            detail.value = data
            if (COMPONENT_TYPE.REVISIT === detail.value?.instance?.component_uuid) {
                formData.revisit_result = detail.value.instance?.runtime_params?.revisit_items || ''
                formData.actual_recommend_dept = detail.value.instance?.runtime_params?.recommend_dept || ''
            }
            if ([COMPONENT_TYPE.NURSING, COMPONENT_TYPE.TREATMENT].includes(detail.value?.instance?.component_uuid)) {
                formData.FILES = (detail.value?.task?.result_data?.nursing_images_url || detail.value?.task?.result_data?.treatment_images_url || []).map(url => ({ url }))
            }
            closeToast()
        }
        const validate = () => {
            if (COMPONENT_TYPE.REVIEW === detail.value?.instance?.component_uuid) {
                if (formData.ITEMS.length === 0) {
                    throw new ErrorToast('请选择复查项目')
                }
                if (formData.TIME.length === 0) {
                    throw new ErrorToast('请选择实际复查时间')
                }
            } else if (COMPONENT_TYPE.NURSING === detail.value?.instance?.component_uuid) {
                if (formData.ITEMS.length === 0) {
                    throw new ErrorToast('请选择护理项目')
                }
                if (formData.TIME.length === 0) {
                    throw new ErrorToast('请选择护理执行时间')
                }
            } else if (COMPONENT_TYPE.REVISIT === detail.value?.instance?.component_uuid) {
                if (formData.revisit_result === '') {
                    throw new ErrorToast('请输入相关诊断')
                }
                if (formData.TIME.length === 0) {
                    throw new ErrorToast('请选择实际复诊时间')
                }
            } else if (COMPONENT_TYPE.TREATMENT === detail.value?.instance?.component_uuid) {
                if (formData.ITEMS.length === 0) {
                    throw new ErrorToast('请选择治疗项目')
                }
                if (formData.TIME.length === 0) {
                    throw new ErrorToast('请选择治疗执行时间')
                }
            }
        }
        const uploadImages = async () => {
            return Promise.all(formData.FILES.map(async (file) => {
                const _formData = new FormData()
                _formData.append('img', file.file as File)
                const { data } = await uploadFile(_formData)
                formData.IMAGES = (formData.IMAGES || []).concat(Array.isArray(data) ? data[0] : data)
            }))
        }
        const handleSubmit = async () => {
            validate()
            showLoadingToast()
            await uploadImages()
            await confirmPlanDetail({
                ...routeQuery,
                result_data: {
                    ...routeQuery,
                    ...formData,
                    FILES: [],
                    task_id: routeQuery.instance_id,
                    component_uuid: detail.value?.instance?.component_uuid,
                    com_resource_id: routeQuery.instance_id,
                    component_code: detail.value?.instance?.component_uuid,

                    review_items: detail.value.instance?.runtime_params?.review_items?.filter(v => formData.ITEMS.includes(v.review_item_code)),
                    nursing_items: detail.value.instance?.runtime_params?.nursing_item_list?.filter(v => formData.ITEMS.includes(v.nursing_item_code)),
                    treatment_items: detail.value.instance?.runtime_params?.treatment_plan_items?.filter(v => formData.ITEMS.includes(v.treatment_item_code)),
                    actual_medication: detail.value.instance?.runtime_params?.medicine?.filter(v => formData.ITEMS.includes(v.medicine_code)),

                    actual_review_time: `${formData.TIME.join(' ')}:00`,
                    actual_revisit_time: `${formData.TIME.join(' ')}:00`,
                    treatment_date: `${formData.TIME.join(' ')}:00`,
                    actual_medication_time: `${formData.TIME.join(' ')}:00`,

                    nursing_images: formData.IMAGES.map(v => v.key),
                    nursing_images_url: formData.IMAGES.map(v => v.url),
                    treatment_images: formData.IMAGES.map(v => v.key),
                    treatment_images_url: formData.IMAGES.map(v => v.url),

                    nursing_time: `${formData.TIME.join(' ')}:00`,
                    archive_items: Object.keys(formData.ARCHIVE).map(key => ({ field_code: key, field_value: formData.ARCHIVE[key] })),
                    user_info: {
                        ...routeQuery,
                    },
                },
            })
            closeToast()
            await showDialog({ title: '提示', message: '提交成功' })
            router.back()
        }
        onMounted(() => {
            detailGet()
        })

        const dateTimeGroup = defineComponent((props) => {
            const currentDate = ref<number[]>([new Date().getFullYear(), new Date().getMonth() + 1, new Date().getDate()])
            const currentTime = ref<number[]>([new Date().getHours(), new Date().getMinutes()])

            return () => (
                <GpmPickerGroup
                    title="请选择"
                    tabs={['选择日期', '选择时间']}
                    onConfirm={() => {
                        if (currentDate.value.length !== 3 || currentTime.value.length !== 2) {
                            showToast('请选择日期和时间')
                            return
                        }
                        formData.TIME = [currentDate.value.join('-'), currentTime.value.join(':')]
                        props.close()
                    }}
                    onCancel={() => {
                        props.close()
                    }}
                >
                    <GpmDatePicker
                        formatter={(type, option) => {
                            if (type === 'year') {
                                option.text += '年'
                            }
                            if (type === 'month') {
                                option.text += '月'
                            }
                            if (type === 'day') {
                                option.text += '日'
                            }
                            return option
                        }}
                        v-model={currentDate.value}
                    >
                    </GpmDatePicker>
                    <GpmTimePicker
                        formatter={(type, option) => {
                            if (type === 'hour') {
                                option.text += '时'
                            }
                            if (type === 'minute') {
                                option.text += '分'
                            }
                            return option
                        }}
                        v-model={currentTime.value}
                    >
                    </GpmTimePicker>
                </GpmPickerGroup>
            )
        }, { props: ['close'] })

        const showTimePicker = () => {
            const _close = showPopupCustom({
                component: dateTimeGroup,
                componentProps: {
                    close: () => _close(),
                },
            })
        }

        const RecordCard = defineComponent((props) => {
            return () => (
                <GlobalCard pure class={bem('recordCard', { disabled: props.disabled })}>
                    <GpmTabs shrink>
                        <GpmTab title="治疗说明">
                            <div class={bem('recordCard-tab')}>
                                <GpmUploader v-model={formData.FILES} multiple />
                            </div>
                        </GpmTab>
                        <GpmTab title="体征记录">
                            <div class={bem('recordCard-tab')}>
                                <GpmCellGroup>
                                    <GpmField
                                        label="体温"
                                        placeholder="请输入"
                                        v-model={formData.ARCHIVE.temperature}
                                        colon
                                    >
                                        {{
                                            'right-icon': () => '℃',
                                        }}
                                    </GpmField>
                                    <GpmField
                                        label="脉搏"
                                        placeholder="请输入"
                                        v-model={formData.ARCHIVE.pulse}
                                        colon
                                    >
                                        {{
                                            'right-icon': () => '次/分',
                                        }}
                                    </GpmField>
                                    <GpmField
                                        label="呼吸"
                                        placeholder="请输入"
                                        v-model={formData.ARCHIVE.respiratory_rate}
                                        colon
                                    >
                                        {{
                                            'right-icon': () => '次/分',
                                        }}
                                    </GpmField>
                                    <GpmField
                                        label="收缩压"
                                        placeholder="请输入"
                                        v-model={formData.ARCHIVE.systolic_pressure}
                                        colon
                                    >
                                        {{
                                            'right-icon': () => 'mmHg',
                                        }}
                                    </GpmField>
                                    <GpmField
                                        label="舒张压"
                                        placeholder="请输入"
                                        v-model={formData.ARCHIVE.diastolic_pressure}
                                        colon
                                    >
                                        {{
                                            'right-icon': () => 'mmHg',
                                        }}
                                    </GpmField>
                                </GpmCellGroup>
                            </div>
                        </GpmTab>
                    </GpmTabs>
                </GlobalCard>
            )
        }, { props: { disabled: Boolean } })
        const PageForm = defineComponent(() => {
            return () => (
                <>
                    {
                        COMPONENT_TYPE.REVIEW === detail.value?.instance?.component_uuid
                            ? (
                                    <GlobalCard title="复查项目" border colorful>
                                        <GpmCheckboxGroup v-model={formData.ITEMS} class={bem('list')}>
                                            {
                                                detail.value?.instance?.runtime_params?.review_items?.map(v => (
                                                    <GpmCheckbox
                                                        name={v.review_item_code}
                                                        icon-size="20"
                                                        label-position="left"
                                                    >
                                                        <div class={bem('list-item')}>
                                                            <span><IconCustom size={24} icon="task/plan" /></span>
                                                            <em>{ v.review_item_name }</em>
                                                        </div>
                                                    </GpmCheckbox>
                                                ))
                                            }
                                        </GpmCheckboxGroup>
                                        <div class={bem('form')}>
                                            <GpmField
                                                labelWidth="7em"
                                                label="复查时间："
                                                modelValue={formData.TIME.join(' ')}
                                                placeholder="请选择"
                                                isLink
                                                inputAlign="right"
                                                readonly
                                                clickable
                                                onClick={() => showTimePicker()}
                                            />
                                            <GpmTitle icon="task/plan" size="content" text="备注说明" />
                                            <GpmField labelWidth="7em" v-model={formData.remarks} type="textarea" placeholder="用文字记录您的复查计划" />
                                        </div>
                                    </GlobalCard>
                                ) : COMPONENT_TYPE.NURSING === detail.value?.instance?.component_uuid ? (
                                    <GlobalCard title="护理项目" border colorful>
                                        <GpmCheckboxGroup v-model={formData.ITEMS} class={bem('list')}>
                                            {
                                                detail.value?.instance?.runtime_params?.nursing_item_list?.map(v => (
                                                    <GpmCheckbox
                                                        name={v.nursing_item_code}
                                                        icon-size="20"
                                                        label-position="left"
                                                    >
                                                        <div class={bem('list-item')}>
                                                            <span><IconCustom size={24} icon="task/plan" /></span>
                                                            <em>{ v.nursing_item_name }</em>
                                                        </div>
                                                    </GpmCheckbox>
                                                ))
                                            }
                                        </GpmCheckboxGroup>
                                        <div class={bem('form')}>
                                            <GpmField
                                                labelWidth="7em"
                                                label="护理执行时间："
                                                modelValue={formData.TIME.join(' ')}
                                                placeholder="请选择"
                                                isLink
                                                inputAlign="right"
                                                readonly
                                                clickable
                                                onClick={() => showTimePicker()}
                                            />
                                            <GpmTitle icon="task/plan" size="content" text="备注说明" />
                                            <GpmField labelWidth="7em" v-model={formData.nursing_record} type="textarea" placeholder="用文字记录您的护理计划" />
                                        </div>
                                    </GlobalCard>
                                ) : COMPONENT_TYPE.REVISIT === detail.value?.instance?.component_uuid ? (
                                    <GlobalCard title="复诊项目" border colorful>
                                        <div class={bem('form')}>
                                            <GpmField
                                                labelWidth="7em"
                                                label="相关诊断："
                                                placeholder="请输入"
                                                inputAlign="right"
                                                v-model={formData.revisit_result}
                                            />
                                            <GpmField
                                                labelWidth="7em"
                                                label="复诊科室："
                                                placeholder="请输入"
                                                inputAlign="right"
                                                v-model={formData.actual_recommend_dept}
                                            />
                                            <GpmField
                                                labelWidth="7em"
                                                label="实际复诊时间："
                                                modelValue={formData.TIME.join(' ')}
                                                placeholder="请选择"
                                                isLink
                                                inputAlign="right"
                                                readonly
                                                clickable
                                                onClick={() => showTimePicker()}
                                            />
                                            <GpmTitle icon="task/plan" size="content" text="备注说明" />
                                            <GpmField labelWidth="7em" v-model={formData.remarks} type="textarea" placeholder="用文字记录您的复诊计划" />
                                        </div>
                                    </GlobalCard>
                                ) : COMPONENT_TYPE.TREATMENT === detail.value?.instance?.component_uuid ? (
                                    <GlobalCard title="治疗项目" border colorful>
                                        <GpmCheckboxGroup v-model={formData.ITEMS} class={bem('list')}>
                                            {
                                                detail.value?.instance?.runtime_params?.treatment_plan_items?.map(v => (
                                                    <GpmCheckbox
                                                        name={v.treatment_item_code}
                                                        icon-size="20"
                                                        label-position="left"
                                                    >
                                                        <div class={bem('list-item')}>
                                                            <span><IconCustom size={24} icon="task/plan" /></span>
                                                            <em>{ v.treatment_item_name }</em>
                                                        </div>
                                                    </GpmCheckbox>
                                                ))
                                            }
                                        </GpmCheckboxGroup>
                                        <div class={bem('form')}>
                                            <GpmField
                                                labelWidth="7em"
                                                label="治疗执行时间："
                                                modelValue={formData.TIME.join(' ')}
                                                placeholder="请选择"
                                                isLink
                                                inputAlign="right"
                                                readonly
                                                clickable
                                                onClick={() => showTimePicker()}
                                            />
                                            <GpmTitle icon="task/plan" size="content" text="备注说明" />
                                            <GpmField labelWidth="7em" v-model={formData.treatment_record} type="textarea" placeholder="用文字记录您的治疗计划" />

                                        </div>
                                    </GlobalCard>
                                ) : COMPONENT_TYPE.MEDICATION === detail.value?.instance?.component_uuid ? (
                                    <GlobalCard title="用药计划" border colorful>
                                        <GpmCheckboxGroup v-model={formData.ITEMS} class={bem('list')}>
                                            {
                                                detail.value?.instance?.runtime_params?.medicine?.map(v => (
                                                    <GpmCheckbox
                                                        name={v.medicine_code}
                                                        icon-size="20"
                                                        label-position="left"
                                                    >
                                                        <div class={bem('list-item')}>
                                                            <span><IconCustom size={24} icon="task/plan" /></span>
                                                            <em>{ v.medicine_name }</em>
                                                        </div>
                                                    </GpmCheckbox>
                                                ))
                                            }
                                        </GpmCheckboxGroup>
                                        <div class={bem('form')}>
                                            <GpmField
                                                labelWidth="7em"
                                                label="实际打卡时间："
                                                modelValue={formData.TIME.join(' ')}
                                                placeholder="请选择"
                                                isLink
                                                inputAlign="right"
                                                readonly
                                                clickable
                                                onClick={() => showTimePicker()}
                                            />
                                        </div>
                                    </GlobalCard>
                                ) : <GpmEmpty description="暂无数据" />
                    }
                    {
                        [COMPONENT_TYPE.NURSING, COMPONENT_TYPE.TREATMENT].includes(detail.value?.instance?.component_uuid)
                        && <RecordCard />
                    }
                    <GpmBottomButton
                        // various
                        gap
                        buttons={[
                            // { text: '时间选择', render: () => (
                            //     <GpmButton
                            //         class={bem('bottomTime')}
                            //         block
                            //         onClick={() => {
                            //             showPopupCustom({
                            //                 component: GpmTimePicker,
                            //                 componentProps: {
                            //                     title: '选择时间',
                            //                     formatter: (type, option) => {
                            //                         if (type === 'hour') {
                            //                             option.text += '时'
                            //                         }
                            //                         if (type === 'minute') {
                            //                             option.text += '分'
                            //                         }
                            //                         return option
                            //                     },
                            //                 },
                            //             })
                            //         }}
                            //     >
                            //         <IconCustom icon="clock" />
                            //         <em>
                            //             { formatTime({}) }
                            //         </em>
                            //         <IconCaretUpFilled g-ml-auto />
                            //     </GpmButton>
                            // ) },
                            { text: '提交', onClick: handleSubmit },
                        ]}
                    />
                </>
            )
        })

        const PageDetail = defineComponent(() => {
            const list = computed(() => {
                if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.REVIEW) {
                    return detail.value?.task?.result_data?.actual_review_items?.map(v => ({ ...v, TEXT: v.review_item_name })) || []
                } else if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.NURSING) {
                    return detail.value?.task?.result_data?.actual_nursing_items?.map(v => ({ ...v, TEXT: v.nursing_item_name })) || []
                } else if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.TREATMENT) {
                    return detail.value?.task?.result_data?.actual_treatment_items?.map(v => ({ ...v, TEXT: v.treatment_item_name })) || []
                } else if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.REVISIT) {
                    // return detail.value?.task?.result_data?.actual_revisit_items?.map(v => ({ ...v, TEXT: v.revisit_item_name })) || [{TEXT: detail.value?.task?.result_data?.result_data}]
                    return [{ TEXT: detail.value?.task?.result_data?.revisit_result }]
                } else if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.MEDICATION) {
                    return detail.value?.task?.result_data?.actual_medication?.map(v => ({ ...v, TEXT: v.medicine_name })) || []
                } else {
                    return []
                }
            })
            const fields = computed(() => {
                if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.REVIEW) {
                    return [
                        // { label: '复查项目', value: detail.value?.task?.result_data?.actual_review_items?.map(v => v.review_item_name).join('、') || '-' },
                        { label: '实际复查时间', value: detail.value?.task?.result_data?.actual_review_time || '-' },
                        { label: '备注', value: detail.value?.task?.result_data?.remarks || '-' },
                    ]
                } else if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.NURSING) {
                    return [
                        // { label: '护理项目', value: detail.value?.task?.result_data?.actual_nursing_items?.map(v => v.nursing_item_name).join('、') || '-' },
                        { label: '护理执行时间', value: detail.value?.task?.result_data?.nursing_time || '-' },
                        { label: '本次护理记录', value: detail.value?.task?.result_data?.nursing_record || '-' },
                    ]
                } else if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.TREATMENT) {
                    return [
                        // { label: '治疗项目', value: detail.value?.task?.result_data?.actual_treatment_items?.map(v => v.treatment_item_name).join('、') || '-' },
                        { label: '治疗执行时间', value: detail.value?.task?.result_data?.treatment_date || '-' },
                        { label: '本次治疗记录', value: detail.value?.task?.result_data?.treatment_record || '-' },
                    ]
                } else if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.REVISIT) {
                    return [
                        // { label: '相关诊断', value: detail.value?.task?.result_data?.actual_revisit_items?.map(v => v.revisit_item_name).join('、') || '-' },
                        { label: '复诊科室', value: `${detail.value?.task?.result_data?.actual_recommend_dept}` },
                        { label: '实际复诊时间', value: detail.value?.task?.result_data?.actual_revisit_time },
                        { label: '备注', value: detail.value?.task?.result_data?.remarks || '-' },
                    ]
                } else if (detail.value?.instance?.component_uuid === COMPONENT_TYPE.MEDICATION) {
                    return [
                        // { label: '药品项目', value: detail.value?.task?.result_data?.actual_medication?.map(v => v.medicine_name).join('、') || '-' },
                        { label: '实际打卡时间', value: detail.value?.task?.result_data?.actual_medication_time },
                    ]
                } else {
                    return []
                }
            })

            const fieldsClose = computed(() => {
                return [
                    { label: '关闭类型', value: detail.value?.task?.status === TASK_STATUS.EXPIRED ? '自动逾期' : detail.value?.task?.status === TASK_STATUS.DELETE ? '手动关闭' : (CLOSE_REASON.label[detail.value?.task?.close_reason] || '-') },
                    { label: '关闭时间', value: detail.value?.task?.close_time || '-' },
                    { label: '关闭原因', value: (detail.value?.task?.close_reason_desc || CLOSE_REASON.label[detail.value?.task?.close_reason]) || '-' },
                ]
            })

            return () => (
                <>
                    <GlobalCard title="任务详情" border colorful>
                        {
                            !!list.value.length && (
                                <GpmRadioGroup class={bem('list', { disabled: true })}>
                                    {
                                        list.value.map(v => (
                                            <GpmRadio
                                                icon-size="20"
                                                label-position="left"
                                            >
                                                <div class={bem('list-item')}>
                                                    <span><IconCustom size={24} icon="task/plan" /></span>
                                                    <em>{ v.TEXT || '-' }</em>
                                                </div>
                                            </GpmRadio>
                                        ))
                                    }
                                </GpmRadioGroup>
                            )
                        }
                        <div class={bem('form')}>
                            {
                                fields.value.map(v => (
                                    <GpmField labelWidth="7em" inputAlign="right" readonly modelValue={v.value || '-'} label={v.label} placeholder="暂无描述">
                                        {{ input: () => v.value || '-' }}
                                    </GpmField>
                                ))
                            }
                            {
                                detail.value?.task?.status === TASK_STATUS.DELETE && (
                                    <>
                                        <GpmTitle icon="task/plan" size="content" text="关闭说明" />
                                        {
                                            fieldsClose.value.map(v => <GpmField labelWidth="7em" inputAlign="right" readonly modelValue={v.value || '-'} label={v.label} placeholder="暂无描述" />)
                                        }
                                    </>
                                )
                            }
                        </div>
                    </GlobalCard>
                    {
                        [COMPONENT_TYPE.NURSING, COMPONENT_TYPE.TREATMENT].includes(detail.value?.instance?.component_uuid)
                        && <RecordCard disabled />
                    }
                </>
            )
        })

        return () => (
            <div class={bem()}>
                {
                    isPending.value ? <PageForm /> : <PageDetail />
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default TaskDetailPlan
