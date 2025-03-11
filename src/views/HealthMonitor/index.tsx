import type { ExtractPublicPropTypes } from 'vue'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { HealthMonitorBloodPressure } from '@src/views/HealthMonitor/Tabs/BloodPressure.tsx'
import { HealthMonitorBloodSugar } from '@src/views/HealthMonitor/Tabs/BloodSugar.tsx'
import { HealthMonitorBodyWeight } from '@src/views/HealthMonitor/Tabs/BodyWeight.tsx'
import { defineComponent, reactive } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('HealthMonitor')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HealthMonitor = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const state = reactive({
            activeTab: route.query.tab || 'bloodPressure',
        })

        return () => (
            <div class={bem()}>
                <GpmTabs v-model={state.activeTab}>
                    {[
                        { title: '血压', name: 'bloodPressure', component: <HealthMonitorBloodPressure /> },
                        { title: '血糖', name: 'bloodSugar', component: <HealthMonitorBloodSugar /> },
                        { title: '体重', name: 'bodyWeight', component: <HealthMonitorBodyWeight /> },
                    ].map(tab => (
                        <GpmTab
                            key={tab.name}
                            title={tab.title}
                            name={tab.name}
                        >
                            {tab.component}
                        </GpmTab>
                    ))}
                </GpmTabs>
            </div>
        )
    },
    { name, props: componentProps },
)

export default HealthMonitor
