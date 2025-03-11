import type { StatisticData } from '@src/views/HealthMonitor/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton, GpmRuler } from '@gupo-mobile/ui'
import { GpmField } from '@src/components/UI'
import { validateFormData } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { formatTime } from '@src/utils/time.ts'
import { closeToast, showLoadingToast, showOverlayLoadingToast, showSuccessToast } from '@src/utils/toast.ts'
import { HealthMonitorEmpty } from '@src/views/HealthMonitor/components/HealthMonitorEmpty'
import { HealthMonitorRecordPopup } from '@src/views/HealthMonitor/components/HealthMonitorRecordPopup'
import { addRecordData, getStatisticData } from '@src/views/HealthMonitor/server.ts'
import { getRiseOrFallType } from '@src/views/HealthMonitor/util.ts'
import { SelfManageChart } from '@src/views/HealthProfile/components/SelfManageChart'
import { defineComponent, onMounted, reactive } from 'vue'

const [name, bem] = createNamespace('HealthMonitorBodyWeight')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HealthMonitorBodyWeight = defineComponent(
    (props: ComponentProps) => {
        const chartData = reactive({
            data: [] as StatisticData[][],
            loading: false,
            unit: 'kg',
        })
        const state = reactive({
            recordPopupVisible: false,
            currentData: {
                tag: '',
                type: '',
                value: '',
                updateTime: '',
            },
            formData: {
                type: 'weight',
                weight: 50,
            },
        })

        const getData = async () => {
            showOverlayLoadingToast()
            const { data } = await getStatisticData({ type: 'weight' })
            closeToast()
            chartData.data = data
        }

        const addData = async () => {
            validateFormData([{ value: state.formData.weight, name: '体重' }])
            showLoadingToast()
            // @ts-expect-error none
            await addRecordData(state.formData)
            state.recordPopupVisible = false
            showSuccessToast({ message: '录入成功' })
            getData()
        }

        const handleChartAxisPointerChange = (item: { dataIndex: number }) => {
            const currentItem = chartData.data[0][item.dataIndex]
            state.currentData.updateTime = formatTime({
                time: currentItem.date * 1000,
                format: 'YYYY-MM-DD HH:mm',
            }) as string
            state.currentData.tag = currentItem.tag
            state.currentData.value = currentItem.value
            state.currentData.type = getRiseOrFallType(currentItem.value_type)
            state.formData.weight = Number(currentItem.value) || 50
        }

        onMounted(getData)

        return () => (
            <div class={bem()}>
                {chartData.data.length ? (
                    <>
                        <div class="healthMonitor-chartWrapper">
                            <div class="healthMonitor-chartWrapper-head">
                                <p>
                                    体重
                                    <span>kg</span>
                                </p>
                            </div>
                            <SelfManageChart
                                {...chartData}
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
                    title="录入体重测量结果"
                    v-slots={{
                        default: () => (
                            <div class="healthMonitor-recordPopup">
                                <div class="healthMonitor-recordPopup-rulerItem">
                                    <div class="healthMonitor-recordPopup-rulerItem-top">
                                        <span>体重</span>
                                        <GpmField
                                            modelValue={state.formData.weight}
                                            onUpdate:modelValue={v => state.formData.weight = Number(v)}
                                            class="healthMonitor-recordPopup-rulerItem-top-input"
                                        />
                                        <span>kg</span>
                                    </div>
                                    <div class="healthMonitor-recordPopup-rulerItem-bottom">
                                        <GpmRuler v-model={state.formData.weight} min={20} max={200} type="float" />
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
