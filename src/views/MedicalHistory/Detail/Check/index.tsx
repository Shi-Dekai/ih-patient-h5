import type { ExtractPublicPropTypes } from 'vue'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { CheckList } from '@src/views/MedicalHistory/Detail/components/CheckList'
import { getMedicalHistoryData } from '@src/views/MedicalHistory/server.ts'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('medicalHistoryCheck')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const MedicalHistoryCheck = defineComponent(
    (props: ComponentProps) => {
        const illnessInfo = ref(null)
        const images = ref([])
        const loading = ref(false)

        const getIllnessImages = async () => {
            loading.value = true
            const { data } = await getMedicalHistoryData({
                type: 'dicom',
                method: 'get',
                hid: router.currentRoute.value.query.hid,
                dicom_id: router.currentRoute.value.query.dicom_id,
            }).finally(() => {
                loading.value = false
            })
            images.value = data
        }

        const getIllnessInfo = async () => {
            loading.value = true
            try {
                const { data } = await getMedicalHistoryData({
                    type: 'check',
                    method: 'get',
                    hid: router.currentRoute.value.query.hid,
                    related_id: router.currentRoute.value.query.id,
                    related_type: 'an',
                })
                illnessInfo.value = data[0] || {}
            } finally {
                loading.value = false
            }
        }

        onMounted(() => {
            getIllnessInfo()
            getIllnessImages()
        })

        return () => (
            <div class={bem()}>
                <CheckList loading={loading.value} illnessInfo={illnessInfo.value} images={images.value} />
            </div>
        )
    },
    { name, props: componentProps },
)

export default MedicalHistoryCheck
