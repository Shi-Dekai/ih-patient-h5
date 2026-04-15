import type { InspectionCardItem } from '@src/views/User/Inspection/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GpmButton, GpmDatePicker, GpmIcon, GpmPickerGroup, GpmTab, GpmTabs } from '@src/components/UI'
import { usePopup } from '@src/hooks/usePopup'
import { createNamespace } from '@src/utils/create.ts'
import { dayjs } from '@src/utils/time.ts'
import { getReportInfoList } from '@src/views/User/Inspection/server.ts'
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
            report_start_date: '',
            report_end_date: '',
        })

        const dateText = computed(() =>
            formData.value.report_start_date && formData.value.report_end_date
                ? `${formData.value.report_start_date} - ${formData.value.report_end_date}`
                : '请选择时间',
        )

        const endMinDate = computed(
            () => new Date(Number(formData.value.startDate?.[0]), Number(formData.value.startDate?.[1]) - 1, Number(formData.value.startDate?.[2])),
        )

        const tabs = [
            { title: '全部', name: '' },
            { title: '检查', name: '1' },
            { title: '检验', name: '2' },
        ]

        const router = useRouter()
        const handleDetail = (item: InspectionCardItem) => {
            router.push({
                name: 'InspectionDetail',
                query: {
                    itemType: item.itemType,
                    data: JSON.stringify(item.rawData),
                },
            })
        }
        const tabsKey = ref(0)

        return () => (
            <div class={bem()}>
                <div class={bem('timeRange')} onClick={() => showDatePopup()}>
                    <span>{dateText.value}</span>
                    <GpmIcon name="arrow-down" color="#333" class="g-ml-2" />
                </div>
                <GpmTabs class={bem('tabs')} key={tabsKey.value}>
                    {tabs.map(tab => (
                        <GpmTab title={tab.title} name={tab.name} key={tab.name}>
                            <GpmDataList
                                request={getReportInfoList}
                                requestParams={{
                                    report_start_date: formData.value.report_start_date,
                                    report_end_date: formData.value.report_end_date,
                                    report_type: tab.name,
                                }}
                                listItem={({ item }) => (
                                    <div class="report-item">
                                        <div class="report-item__header">
                                            <div class="report-item__title">
                                                <span>{item.title}</span>
                                                <span class={`report-item__type report-item__type--${item.itemType}`}>
                                                    {item.typeLabel}
                                                </span>
                                            </div>
                                            {item.itemType === 'test' ? (
                                                <div class="report-item__abnormal">
                                                    检验项目
                                                    {' '}
                                                    <span class="abnormal-count">{item.abnormalCount || 0}</span>
                                                    {' '}
                                                    项
                                                </div>
                                            ) : null}
                                        </div>
                                        <div class="report-item__content">
                                            <div class="report-item__row">
                                                <span class="time-label">报告时间:</span>
                                                <span class="time-value">{item.reportTime}</span>
                                            </div>
                                            <div class="report-item__action">
                                                <GpmButton
                                                    type="primary"
                                                    plain
                                                    class="g-h-28px"
                                                    onClick={() => handleDetail(item)}
                                                >
                                                    查看详情
                                                </GpmButton>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            />
                        </GpmTab>
                    ))}
                </GpmTabs>
                <DatePopup position="bottom">
                    <GpmPickerGroup
                        title="选择时间范围"
                        tabs={['开始时间', '结束时间']}
                        next-step-text="下一步"
                        onConfirm={() => {
                            formData.value.report_start_date = formData.value.startDate?.join('-')
                            formData.value.report_end_date = formData.value.endDate?.join('-')
                            closeDatePopup()
                            tabsKey.value += 1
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
