import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { CheckList } from '@src/views/MedicalHistory/Detail/components/CheckList'
import { getMedicalHistoryData } from '@src/views/MedicalHistory/server.ts'
import { type ExtractPublicPropTypes, onMounted, ref } from 'vue'
import { defineComponent } from 'vue'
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
            try {
                const { data } = await getMedicalHistoryData({
                    request_url: '/emr/dicom',
                    request_type: 'get',
                    hid: router.currentRoute.value.query.hid,
                    dicom_id: router.currentRoute.value.query.dicom_id,
                })
                images.value = data?.data?.list || data?.data || []
            } finally {
                loading.value = false
            }
        }

        const getIllnessInfo = async () => {
            loading.value = true
            try {
                const { data } = await getMedicalHistoryData({
                    request_url: '/emr/check',
                    request_type: 'get',
                    hid: router.currentRoute.value.query.hid,
                    related_id: router.currentRoute.value.query.id,
                    related_type: 'an',
                })
                illnessInfo.value = data?.data?.[0] || {}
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
