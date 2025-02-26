import { GpmTab, GpmTabs } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { ExamineList } from '@src/views/MedicalHistory/Detail/components/ExamineList'
import { OutpatientList } from '@src/views/MedicalHistory/Detail/components/OutpatientList'
import { getMedicalHistoryData } from '@src/views/MedicalHistory/server.ts'
import { type ExtractPublicPropTypes, onMounted, ref } from 'vue'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('medicalHistoryOutpatient')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const MedicalHistoryOutpatient = defineComponent(
    (props: ComponentProps) => {
        const loading = ref(false)
        const illnessInfo = ref([])

        const getIllnessInfo = async () => {
            loading.value = true
            try {
                const { data } = await getMedicalHistoryData({
                    request_url: '/emr/prescription',
                    request_type: 'get',
                    hid: router.currentRoute.value.query.hid,
                    related_id: router.currentRoute.value.query.id,
                    related_type: 'mzh',
                })
                illnessInfo.value = data?.data || []
            } finally {
                loading.value = false
            }
        }

        onMounted(() => {
            getIllnessInfo()
        })

        return () => (
            <div class={bem()}>
                <OutpatientList loading={loading.value} list={illnessInfo.value} />
                {/* <GpmTabs animated sticky swipeable background="transparent"> */}
                {/*    <GpmTab title="门诊处方"> */}
                {/*        <OutpatientList loading={loading.value} list={illnessInfo.value} /> */}
                {/*    </GpmTab> */}
                {/*    <GpmTab title="检验报告"> */}
                {/*        <ExamineList list={illnessInfo.value} hasMore={false} /> */}
                {/*    </GpmTab> */}
                {/*    <GpmTab title="医学影像"> */}
                {/*        <OutpatientList loading={loading.value} list={illnessInfo.value} /> */}
                {/*    </GpmTab> */}
                {/* </GpmTabs> */}
            </div>
        )
    },
    { name, props: componentProps },
)

export default MedicalHistoryOutpatient
