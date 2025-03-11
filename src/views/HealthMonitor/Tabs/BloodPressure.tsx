import type { StatisticData } from '@src/views/HealthMonitor/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton, GpmChartBloodPressure, GpmRuler } from '@gupo-mobile/ui'
import { GpmField } from '@src/components/UI'
import { validateFormData } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { formatTime } from '@src/utils/time.ts'
import { closeToast, showLoadingToast, showOverlayLoadingToast, showSuccessToast } from '@src/utils/toast.ts'
import { HealthMonitorEmpty } from '@src/views/HealthMonitor/components/HealthMonitorEmpty'
import { HealthMonitorRecordPopup } from '@src/views/HealthMonitor/components/HealthMonitorRecordPopup'
import { addRecordData, getStatisticData } from '@src/views/HealthMonitor/server.ts'
import { getRiseOrFallType } from '@src/views/HealthMonitor/util.ts'
import { defineComponent, onMounted, reactive, ref } from 'vue'

const [name, bem] = createNamespace('HealthMonitorBloodPressure')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HealthMonitorBloodPressure = defineComponent(
    (props: ComponentProps) => {
        const statisticData = ref<StatisticData[][]>([])
        const state = reactive({
            recordPopupVisible: false,
            currentData: {
                updateTime: '',
                tag: '',
                systolicValue: 0,
                systolicType: '',
                diastolicValue: 0,
                diastolicType: '',
            },
            formData: {
                type: 'bld_prs',
                systolic_pressure: 100,
                diastolic_pressure: 70,
            },
        })

        const getData = async () => {
            showOverlayLoadingToast()
            const { data } = await getStatisticData({ type: 'bld_prs' })
            closeToast()
            statisticData.value = data
        }

        const addData = async () => {
            validateFormData([
                { value: state.formData.systolic_pressure, name: '收缩压' },
                { value: state.formData.diastolic_pressure, name: '舒张压' },
            ])
            showLoadingToast()
            // @ts-expect-error none
            await addRecordData(state.formData)
            state.recordPopupVisible = false
            showSuccessToast({ message: '录入成功' })
            getData()
        }

        const handleChartAxisPointerChange = (item: { dataIndex: number }) => {
            const currentItemSystolic = statisticData.value[0][item.dataIndex]
            const currentItemDiastolic = statisticData.value[1][item.dataIndex]
            state.currentData.updateTime = formatTime({
                time: currentItemSystolic.date * 1000,
                format: 'YYYY-MM-DD HH:mm',
            }) as string
            state.currentData.tag = currentItemSystolic.tag
            state.currentData.systolicType = getRiseOrFallType(currentItemSystolic.value_type)
            state.currentData.systolicValue = Number(currentItemSystolic.value)
            state.currentData.diastolicType = getRiseOrFallType(currentItemDiastolic.value_type)
            state.currentData.diastolicValue = Number(currentItemDiastolic.value)
            state.formData.systolic_pressure = Number(currentItemSystolic.value) || 100
            state.formData.diastolic_pressure = Number(currentItemDiastolic.value) || 70
        }

        onMounted(getData)

        return () => (
            <div class={bem()}>
                {statisticData.value.length ? (
                    <>
                        <div class="healthMonitor-chartWrapper">
                            <div class="healthMonitor-chartWrapper-head">
                                <p>
                                    血压
                                    <span>mmHg</span>
                                </p>
                                <em>
                                    <span class="error">异常</span>
                                    <span>正常</span>
                                </em>
                            </div>
                            <GpmChartBloodPressure
                                data={statisticData.value}
                                onAxisPointerChange={handleChartAxisPointerChange}
                                autoShowTip
                            />
                        </div>
                        <p class="healthMonitor-updateTime">
                            {state.currentData.updateTime}
                            {' '}
                            {state.currentData.tag}
                        </p>
                        <GpmBottomButton buttons={[
                            { text: '手动录入测量结果', onClick: () => (state.recordPopupVisible = true) },
                        ]}
                        />
                    </>
                ) : (
                    <HealthMonitorEmpty onClick={() => state.recordPopupVisible = true} />
                )}

                <HealthMonitorRecordPopup
                    v-model:show={state.recordPopupVisible}
                    onConfirm={addData}
                    title="录入血压测量结果"
                    v-slots={{
                        default: () => (
                            <div class="healthMonitor-recordPopup">
                                <div class="healthMonitor-recordPopup-rulerItem">
                                    <div class="healthMonitor-recordPopup-rulerItem-top">
                                        <span>收缩压</span>
                                        <GpmField
                                            modelValue={state.formData.systolic_pressure}
                                            onUpdate:modelValue={v => state.formData.systolic_pressure = Number(v)}
                                            type="number"
                                            class="healthMonitor-recordPopup-rulerItem-top-input"
                                        />
                                        <span>mmHg</span>
                                    </div>
                                    <div class="recordPopup-rulerItem-bottom">
                                        <GpmRuler v-model={state.formData.systolic_pressure} min={10} max={300} />
                                    </div>
                                </div>
                                <div class="healthMonitor-recordPopup-rulerItem">
                                    <div class="healthMonitor-recordPopup-rulerItem-top">
                                        <span>舒张压</span>
                                        <GpmField
                                            modelValue={state.formData.diastolic_pressure}
                                            onUpdate:modelValue={v => state.formData.diastolic_pressure = Number(v)}
                                            class="healthMonitor-recordPopup-rulerItem-top-input"
                                        />
                                        <span>mmHg</span>
                                    </div>
                                    <div class="healthMonitor-recordPopup-rulerItem-bottom">
                                        <GpmRuler v-model={state.formData.diastolic_pressure} min={10} max={200} />
                                    </div>
                                </div>
                            </div>
                        ),
                    }}
                />
            </div>
        )
    },
    { name, props: componentProps },
)
