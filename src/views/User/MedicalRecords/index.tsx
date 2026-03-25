import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GpmDatePicker, GpmIcon, GpmPickerGroup, GpmTab, GpmTabs } from '@src/components/UI'
import { usePopup } from '@src/hooks/usePopup'
import { createNamespace } from '@src/utils/create.ts'
import { dayjs } from '@src/utils/time.ts'
import { getDiagnosisProcessList } from '@src/views/User/MedicalRecords/server.ts'
import { computed, defineComponent, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserMedicalRecords')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserMedicalRecords = defineComponent(
    (props: ComponentProps) => {
        const cardTabs = [
            { title: '专病诊疗', name: '1' },
            { title: '全部诊疗', name: '2' },
        ]

        const diagnosisTabs = [
            { title: '全部', name: '' },
            { title: '门诊', name: '1' },
            { title: '出院', name: '2' },
        ]

        const TabItem = defineComponent({
            props: {
                trackType: {
                    type: String,
                    required: true,
                },
            },
            setup(tabProps) {
                const { Popup: DatePopup, closePopup: closeDatePopup, showPopup: showDatePopup } = usePopup()
                const formData = ref({
                    startDate: [dayjs().year(), dayjs().month() + 1, dayjs().date()],
                    endDate: [dayjs().year(), dayjs().month() + 1, dayjs().date()],
                    process_start_date: '',
                    process_end_date: '',
                })

                const dateText = computed(() =>
                    formData.value.process_start_date && formData.value.process_end_date
                        ? `${formData.value.process_start_date} - ${formData.value.process_end_date}`
                        : '请选择时间',
                )

                const endMinDate = computed(
                    () => new Date(Number(formData.value.startDate?.[0]), Number(formData.value.startDate?.[1]) - 1, Number(formData.value.startDate?.[2])),
                )

                return () => (
                    <div class={bem('tabItem')}>
                        <div class={bem('tabItem-timeRange')} onClick={() => showDatePopup()}>
                            <span>{dateText.value}</span>
                            <GpmIcon name="arrow-down" color="#333" class="g-ml-2" />
                        </div>
                        <GpmTabs class={bem('tabs')}>
                            {diagnosisTabs.map(tab => (
                                <GpmTab title={tab.title} name={tab.name} key={tab.name}>
                                    <div class={bem('list')}>
                                        <GpmDataList
                                            request={getDiagnosisProcessList}
                                            requestParams={{
                                                process_start_date: formData.value.process_start_date,
                                                process_end_date: formData.value.process_end_date,
                                                track_type: tabProps.trackType,
                                                diagnosis_type: tab.name,
                                            }}
                                            listItem={({ item }) => {
                                                const diagnosisType = item.vst_tp_nm || ''

                                                return (
                                                    <div class="medical-record-item">
                                                        <div class="record-header">
                                                            <span class="record-date">{item.vst_dt_tm || '-'}</span>
                                                            <span class="record-hospital">{item.mdc_org_nm || '-'}</span>
                                                        </div>
                                                        <div class="record-detail">
                                                            <span class="detail-label">科室:</span>
                                                            <span class="detail-value">{item.vst_dpt_nm || '-'}</span>
                                                            <span class="detail-divider">|</span>
                                                            <span class="detail-value">{item.vst_dct_nm || '-'}</span>
                                                            {diagnosisType && <span class={`type-tag type-${diagnosisType}`}>{diagnosisType}</span>}
                                                        </div>
                                                        <div class="record-detail">
                                                            <span class="detail-label">诊断:</span>
                                                            <span class="detail-value">{item.diag_icd10_nm || '-'}</span>
                                                        </div>
                                                    </div>
                                                )
                                            }}
                                        />
                                    </div>
                                </GpmTab>
                            ))}
                        </GpmTabs>
                        <DatePopup position="bottom">
                            <GpmPickerGroup
                                title="选择时间范围"
                                tabs={['开始时间', '结束时间']}
                                next-step-text="下一步"
                                onConfirm={() => {
                                    formData.value.process_start_date = formData.value.startDate?.join('-')
                                    formData.value.process_end_date = formData.value.endDate?.join('-')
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
        })

        return () => (
            <div class={bem()}>
                <GpmTabs type="card" class={bem('cardTabs')}>
                    {cardTabs.map(tab => (
                        <GpmTab title={tab.title} name={tab.name} key={tab.name}>
                            <TabItem trackType={tab.name} />
                        </GpmTab>
                    ))}
                </GpmTabs>
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserMedicalRecords
