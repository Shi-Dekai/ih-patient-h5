import type { ExtractPublicPropTypes } from 'vue'
import { ChartLine } from '@src/components/ChartLine'
import { GpmDialog } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { ExamineList } from '@src/views/MedicalHistory/Detail/components/ExamineList'
import { getMedicalHistoryData } from '@src/views/MedicalHistory/server.ts'
import { computed, defineComponent, nextTick, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('medicalHistoryExamine')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const MedicalHistoryExamine = defineComponent(
    (props: ComponentProps) => {
        const illnessInfo = ref([])
        const loading = ref(false)
        const historyDialogVisible = ref(false)
        const chartVisible = ref(false)
        const chartOptions = ref({})
        const historyList = ref([])

        const isOther = computed(() => router.currentRoute.value.query.is_other)

        const getIllnessInfo = async () => {
            loading.value = true
            try {
                const { data } = await getMedicalHistoryData({
                    type: 'examine/get/detail',
                    method: 'get',
                    hid: router.currentRoute.value.query.hid,
                    related_id: router.currentRoute.value.query.id,
                })
                illnessInfo.value = data || []
            } finally {
                loading.value = false
            }
        }

        const case_history = async (name) => {
            showLoadingToast()
            try {
                const { data } = await getMedicalHistoryData({
                    type: 'examine/get/detail',
                    method: 'get',
                    hid: router.currentRoute.value.query.hid,
                    filter_name: name,
                    related_id: router.currentRoute.value.query.id,
                })
                closeToast()
                if (!data?.length) {
                    showDialog({ title: '提示', message: '暂无历史数据' })
                    return
                }
                historyList.value = data
                chartVisible.value = historyList.value.every(v => !Number.isNaN(Number(v.value)))
                historyDialogVisible.value = true
                await nextTick()
                if (chartVisible.value) {
                    initChart(data)
                }
            } finally {
                closeToast()
            }
        }

        const initChart = (data) => {
            chartOptions.value = {
                grid: {
                    left: '15%',
                    right: '3%',
                    top: '18%',
                    bottom: '22%',
                    containLabel: false,
                },
                xAxis: {
                    data: data.map(v => v.time),
                },
                yAxis: {
                    position: 'left',
                },
                series: [
                    {
                        name: data[0]?.name,
                        type: 'line',
                        itemStyle: {
                            color: '#FFAA00',
                        },
                        lineStyle: {
                            color: '#FFAA00',
                            type: 'solid',
                            width: 1,
                        },
                        emphasis: {
                            scale: true,
                            itemStyle: {
                                color: '#FFAA00',
                                borderColor: '#fff',
                                borderWidth: 1,
                                shadowBlur: 1,
                                shadowColor: '#FFAA00',
                            },
                            lineStyle: {
                                width: 1,
                            },
                        },
                        data: data.map(v => v.value),
                    },
                ],
            }
        }

        onMounted(() => {
            const { is_other, name, result, dob, co2thickness, delta } = router.currentRoute.value.query
            if (is_other) {
                illnessInfo.value = [
                    { name, value: result },
                    { name: 'DOB值', value: dob },
                    { name: '二氧化碳浓度', value: co2thickness },
                    { name: 'delta值', value: delta },
                ]
            } else {
                getIllnessInfo()
            }
        })

        return () => (
            <div class={bem()}>
                <ExamineList list={illnessInfo.value} onItemClick={case_history} hasUnit={!isOther.value} hasMore={!isOther.value} loading={loading.value} />
                <GpmDialog v-model:show={historyDialogVisible.value} width="80%" get-container="body" title="历史记录" close-on-click-overlay class="medicalHistoryExamine-dialog">
                    {chartVisible.value && <ChartLine class="examineChart" option={chartOptions.value} />}
                    {!chartVisible.value && <ExamineList list={historyList.value} />}
                </GpmDialog>
            </div>
        )
    },
    { name, props: componentProps },
)

export default MedicalHistoryExamine
