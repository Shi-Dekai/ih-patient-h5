import type { ExtractPublicPropTypes } from 'vue'
import { GpmLoading } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { ExamineList } from '@src/views/MedicalHistory/Detail/components/ExamineList'
import { getIllnessInfo } from '@src/views/MedicalHistory/server.ts'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('physicalItemDetail')

const componentProps = {
    hid: String,
    related_id: String,
    xm_id: [Number, String],
    onClose: Function,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const PhysicalItemDetail = defineComponent(
    (props: ComponentProps) => {
        const loading = ref(false)
        const list = ref([])

        const illnessInfoGet = async () => {
            loading.value = true
            const { data } = await getIllnessInfo({
                hid: props.hid,
                type: 'physical/detail',
                related_id: props.related_id,
                xm_id: props.xm_id,
            })
            loading.value = false
            list.value = data
        }

        onMounted(() => {
            illnessInfoGet()
        })

        return () => (
            <div class={bem()}>
                {
                    loading.value
                        ? <GpmLoading size="24px" vertical style="margin-top: 20px">加载中...</GpmLoading>
                        : <ExamineList list={list.value} />
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default PhysicalItemDetail
