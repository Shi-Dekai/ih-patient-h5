import { GpmLoading } from '@/components/UI'
import { ExamineList } from '@/views/MedicalHistory/Detail/components/ExamineList'
import { getIllnessInfo } from '@/views/MedicalHistory/server.ts'
import { createNamespace } from '@src/utils/create.ts'
import { type ExtractPublicPropTypes, onMounted, ref } from 'vue'
import { defineComponent } from 'vue'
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
