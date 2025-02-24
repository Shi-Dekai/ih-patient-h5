import outpatientEmptyImage from '@src/assets/medicalHistory/outpatient_empty.png'
import { GpmLoading } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { getMedicalHistoryData } from '@src/views/MedicalHistory/server.ts'
import { type ExtractPublicPropTypes, onMounted, ref } from 'vue'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('medicalHistoryInpatient')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const MedicalHistoryInpatient = defineComponent(
    (props: ComponentProps) => {
        const illnessInfo = ref({})
        const loading = ref(false)

        const getIllnessInfo = async () => {
            loading.value = true
            try {
                const { data } = await getMedicalHistoryData({
                    request_url: `/emr/discharge/get/detail`,
                    request_type: 'get',
                    hid: router.currentRoute.value.query.hid,
                    related_id: router.currentRoute.value.query.id,
                })
                illnessInfo.value = data?.data || {}
            } finally {
                loading.value = false
            }
        }

        onMounted(() => {
            getIllnessInfo()
        })

        return () => (
            <div class={bem()}>
                {
                    loading.value
                        ? <GpmLoading size="24px" vertical style="margin-top: 20px;">加载中...</GpmLoading>
                        : (
                                <div class="discharge">
                                    {!illnessInfo.value.content && (
                                        <div class="no-data">
                                            <img src={outpatientEmptyImage} alt="" />
                                            <p>暂无出院小结</p>
                                        </div>
                                    )}
                                    {illnessInfo.value.content && (
                                        <div class="article" v-html="illnessInfo.value.content"></div>
                                    )}
                                </div>
                            )
                }

            </div>
        )
    },
    { name, props: componentProps },
)

export default MedicalHistoryInpatient
