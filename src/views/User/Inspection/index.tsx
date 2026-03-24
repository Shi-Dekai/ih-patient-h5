import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GpmButton, GpmDatePicker, GpmIcon, GpmPickerGroup, GpmTab, GpmTabs } from '@src/components/UI'
import { usePopup } from '@src/hooks/usePopup'
import { createNamespace } from '@src/utils/create.ts'
import { dayjs } from '@src/utils/time.ts'
import { computed, defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserInspection')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserInspection = defineComponent(
    (props: ComponentProps) => {
        const { Popup: DatePopup, closePopup: closeDatePopup, showPopup: showDatePopup } = usePopup()
        const formData = ref({
            startDate: [dayjs().year(), dayjs().month() + 1, dayjs().date()],
            endDate: [dayjs().year(), dayjs().month() + 1, dayjs().date()],
            report_at_start: '',
            report_at_end: '',
        })
        const dateText = computed(() => formData.value.report_at_start && formData.value.report_at_end ? `${formData.value.report_at_start} - ${formData.value.report_at_end}` : '请选择时间')
        const endMinDate = computed(
            () => new Date(Number(formData.value.startDate?.[0]), Number(formData.value.startDate?.[1]) - 1, Number(formData.value.startDate?.[2])),
        )

        const tabs = [
            { title: '全部', name: '0' },
            { title: '检查', name: '1' },
            { title: '检验', name: '2' },
        ]
        const reportList = [
            {
                title: '呼吸肌力测定',
                type: '检查',
                reportTime: '2025-02-12 12:12',
            },
            {
                title: '血生化',
                type: '检验',
                abnormalCount: 2,
                reportTime: '2025-02-11 11:12',
            },
            {
                title: '血脂常规',
                type: '检验',
                reportTime: '2025-02-10 10:10',
            },
            {
                title: '心肺运动试验',
                type: '检查',
                reportTime: '2025-02-09 09:12',
            },
        ]

        const router = useRouter()
        return () => (
            <div class={bem()}>
                <div class={bem('timeRange')} onClick={() => showDatePopup()}>
                    <span>{dateText.value}</span>
                    <GpmIcon name="arrow-down" color="#333" class="g-ml-2" />
                </div>
                <GpmTabs class={bem('tabs')}>
                    {tabs.map(tab => (
                        <GpmTab title={tab.title} name={tab.name} key={tab.name}>
                            <GpmDataList
                                request={() => ({ data: reportList })}
                                requestParams={{}}
                                listItem={({ item }) => (
                                    <div class="report-item">
                                        <div class="report-item__header">
                                            <div class="report-item__title">
                                                <span>{item.title}</span>
                                                <span class={`report-item__type report-item__type--${item.type}`}>
                                                    {item.type}
                                                </span>
                                            </div>
                                            {item.abnormalCount && (
                                                <div class="report-item__abnormal">
                                                    共
                                                    {' '}
                                                    <span class="abnormal-count">{item.abnormalCount}</span>
                                                    {' '}
                                                    项异常
                                                </div>
                                            )}
                                        </div>
                                        <div class="report-item__content">
                                            <div class="report-item__row">
                                                <span class="time-label">报告时间：</span>
                                                <span class="time-value">{item.reportTime}</span>
                                            </div>
                                            <div class="report-item__action">
                                                <GpmButton
                                                    type="primary"
                                                    plain
                                                    class="g-h-28px"
                                                    onClick={() => router.push({ name: 'InspectionDetail' })}
                                                >
                                                    查看详情
                                                </GpmButton>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            >

                            </GpmDataList>
                        </GpmTab>
                    ))}
                </GpmTabs>
                <DatePopup position="bottom">
                    <GpmPickerGroup
                        title="选择时间范围"
                        tabs={['开始时间', '结束时间']}
                        next-step-text="下一步"
                        onConfirm={() => {
                            formData.value.report_at_start = formData.value.startDate?.join('-')
                            formData.value.report_at_end = formData.value.endDate?.join('-')
                            closeDatePopup()
                        }}
                        onCancel={() => closeDatePopup()}
                    >
                        <GpmDatePicker v-model={formData.value.startDate} />
                        <GpmDatePicker v-model={formData.value.endDate} minDate={endMinDate.value} />
                    </GpmPickerGroup>
                </DatePopup>
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserInspection
