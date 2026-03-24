import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GpmButton, GpmDatePicker, GpmIcon, GpmPickerGroup, GpmTab, GpmTabs } from '@src/components/UI'
import { usePopup } from '@src/hooks/usePopup'
import { createNamespace } from '@src/utils/create.ts'
import { dayjs } from '@src/utils/time.ts'
import { computed, defineComponent, ref } from 'vue'
import { useRouter } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserMedicalRecords')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserMedicalRecords = defineComponent(
    (props: ComponentProps) => {
        const router = useRouter()
        const TabItem = defineComponent(() => {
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
            const recordList = [
                {
                    date: '2025-02-12 12:12',
                    hospital: '萧山区第一人民医院',
                    department: '内分泌科',
                    doctor: '赵*伟',
                    type: '门诊',
                    diagnosis: '肥胖症',
                },
                {
                    date: '2025-02-11 12:12',
                    hospital: '萧山区第一人民医院',
                    department: '内分泌科',
                    doctor: '赵*伟',
                    type: '出院',
                    diagnosis: '肥胖症',
                },
            ]
            return () => (
                <div class={bem('tabItem')}>
                    <div class={bem('tabItem-timeRange')} onClick={() => showDatePopup()}>
                        <span>{dateText.value}</span>
                        <GpmIcon name="arrow-down" color="#333" class="g-ml-2" />
                    </div>
                    <GpmTabs class={bem('tabs')}>
                        {tabs.map(tab => (
                            <GpmTab title={tab.title} name={tab.name} key={tab.name}>
                                <GpmDataList
                                    request={() => ({ data: recordList })}
                                    requestParams={{}}
                                    listItem={({ item }) => (
                                        <div class="medical-record-item">
                                            <div class="record-header">
                                                <span class="record-date">{item.date}</span>
                                                <span class="record-hospital">{item.hospital}</span>
                                            </div>
                                            <div class="record-detail">
                                                <span class="detail-label">科室：</span>
                                                <span class="detail-value">{item.department}</span>
                                                <span class="detail-divider">|</span>
                                                <span class="detail-value">{item.doctor}</span>
                                                <span class={`type-tag type-${item.type}`}>{item.type}</span>
                                            </div>
                                            <div class="record-detail">
                                                <span class="detail-label">诊断：</span>
                                                <span class="detail-value">{item.diagnosis}</span>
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
        })
        return () => (
            <div class={bem()}>
                <GpmTabs type="card" class={bem('cardTabs')}>
                    <GpmTab title="专病诊疗" name="专病诊疗">
                        <TabItem />
                    </GpmTab>
                    <GpmTab title="全部诊疗" name="全部诊疗">
                        <TabItem />
                    </GpmTab>
                </GpmTabs>
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserMedicalRecords
