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

const [name, bem] = createNamespace('HealthMonitorBloodSugar')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HealthMonitorBloodSugar = defineComponent(
    (props: ComponentProps) => {
        const chartData = reactive({
            data: [] as StatisticData[][],
            loading: false,
            unit: 'mmol/L',
            validateColor: (value: number) => value > 11.1 ? '#FF4466' : value < 3 ? '#FF9727' : '#00C7B7',
        })
        const state = reactive({
            recordPopupVisible: false,
            currentData: {
                tag: '',
                updateTime: '',
                type: '',
                value: '',
                time: '',
            },
            formData: {
                type: 'fbg',
                blood_glucose: 7,
                time: '',
            },
        })

        const getData = async () => {
            showOverlayLoadingToast()
            const { data } = await getStatisticData({ type: 'fbg' })
            closeToast()
            chartData.data = data
        }

        const addData = async () => {
            validateFormData([
                { value: state.formData.blood_glucose, name: '血糖' },
                { value: state.formData.time, name: '时间点' },
            ])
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
            state.currentData.time = currentItem.time
            state.currentData.tag = currentItem.tag
            state.currentData.type = getRiseOrFallType(currentItem.value_type)
            state.currentData.value = currentItem.value
            state.formData.blood_glucose = Number(currentItem.value) || 7
        }

        onMounted(getData)

        return () => (
            <div class={bem()}>
                {chartData.data.length !== 0 ? (
                    <>
                        <div class="healthMonitor-chartWrapper">
                            <div class="healthMonitor-chartWrapper-head">
                                <p>
                                    血糖
                                    <span>mmol/L</span>
                                </p>
                                <em>
                                    <span class="error">高</span>
                                    <span>正常</span>
                                    <span class="warn">低</span>
                                </em>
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
                            {state.currentData.time}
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
                    title="录入血糖测量结果"
                    v-slots={{
                        default: () => (
                            <div class="healthMonitor-recordPopup">
                                <div class="healthMonitor-recordPopup-rulerItem">
                                    <div class="healthMonitor-recordPopup-rulerItem-top">
                                        <span>血糖</span>
                                        <GpmField
                                            modelValue={state.formData.blood_glucose}
                                            onUpdate:modelValue={e => state.formData.blood_glucose = Number(e)}
                                            type="number"
                                            class="healthMonitor-recordPopup-rulerItem-top-input"
                                        />
                                        <span>mmol/L</span>
                                    </div>
                                    <div class="recordPopup-rulerItem-bottom">
                                        <GpmRuler v-model={state.formData.blood_glucose} min={0} max={30} type="float" />
                                    </div>
                                </div>
                                <div class="healthMonitor-recordPopup-listItem">
                                    <div class="healthMonitor-recordPopup-listItem-top">
                                        <span>时间点</span>
                                    </div>
                                    <div class="healthMonitor-recordPopup-listItem-bottom">
                                        {['凌晨', '早餐前', '早餐后', '午餐前', '午餐后', '晚餐前', '晚餐后', '睡前'].map(item => (
                                            <div
                                                key={item}
                                                onClick={() => state.formData.time = item}
                                                class={{
                                                    'healthMonitor-recordPopup-listItem-bottom-item': true,
                                                    'active': state.formData.time === item,
                                                }}
                                            >
                                                {item}
                                            </div>
                                        ))}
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
