import type { PatientProjInfo } from '@src/views/User/PersonalizedAssessment/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { PersonalizedAssessmentBaseline } from '@src/views/User/PersonalizedAssessment/components/BaselineAssessment.tsx'
import { PersonalizedAssessmentOutcome } from '@src/views/User/PersonalizedAssessment/components/OutcomeAssessment.tsx'
import { patientProjGet } from '@src/views/User/PersonalizedAssessment/server.ts'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserPersonalizedAssessment')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const tabs = [
    { name: '基线评估', key: 0, component: PersonalizedAssessmentBaseline },
    { name: '结局评估', key: 9, component: PersonalizedAssessmentOutcome },
] as const

export const UserPersonalizedAssessment = defineComponent(
    (props: ComponentProps) => {
        const patientProj = ref<Partial<PatientProjInfo>>({})
        const patientProjLoaded = ref(false)

        const patientProjInfoGet = async () => {
            try {
                const { data } = await patientProjGet()
                patientProj.value = data || {}
            } finally {
                patientProjLoaded.value = true
            }
        }

        onMounted(() => {
            patientProjInfoGet()
        })

        return () => (
            <div class={bem()}>
                {
                    patientProjLoaded.value && (
                        <GpmTabs>
                            {tabs.map((tab) => {
                                const TabComponent = tab.component

                                return (
                                    <GpmTab
                                        key={tab.key}
                                        title={tab.name}
                                        name={tab.key}
                                    >
                                        <TabComponent
                                            projectId={patientProj.value.project_id}
                                            userProjectId={patientProj.value.user_project_id}
                                            userPlanId={patientProj.value.user_plan_id}
                                            reportInstanceId={tab.key === 0 ? patientProj.value.base_eva_id : patientProj.value.end_eva_id}
                                            startTime={patientProj.value.start_time}
                                            endTime={patientProj.value.end_time}
                                        />
                                    </GpmTab>
                                )
                            })}
                        </GpmTabs>
                    )
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserPersonalizedAssessment
