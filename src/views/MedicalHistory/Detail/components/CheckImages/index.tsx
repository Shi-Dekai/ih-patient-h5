import type { ExtractPublicPropTypes, PropType } from 'vue'
import { GpmCol, GpmImage, GpmLoading, GpmRow } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { getMedicalHistoryData } from '@src/views/MedicalHistory/server.ts'
import { defineComponent, onMounted, ref } from 'vue'

const [name, bem] = createNamespace('checkImages')

const componentProps = {
    hid: { type: [String, Array] as PropType<string | string[]>, default: '' },
    dicom_id: { type: String, default: '' },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const CheckImages = defineComponent(
    (props: ComponentProps) => {
        const viewImg = ref([])
        const loading = ref(true)

        const getCheckImages = async () => {
            const { data } = await getMedicalHistoryData({ type: 'dicom', method: 'get', hid: props.hid, dicom_id: props.dicom_id })
            viewImg.value = data
            loading.value = false
        }

        onMounted(() => {
            if (props.dicom_id) {
                getCheckImages()
            }
        })

        return () => (
            <GpmRow class={bem()} gutter="10">
                {viewImg.value.map(val => (
                    <GpmCol span="8" key={val.series_id}>
                        <div style="padding: 5px 0;height: 90px;">
                            <GpmImage width="100%" height="100%" src={val.url} fit="cover">
                                {{
                                    loading: () => <GpmLoading type="spinner" size="20" />,
                                }}
                            </GpmImage>
                        </div>
                    </GpmCol>
                ))}
            </GpmRow>
        )
    },
    { name, props: componentProps },
)
