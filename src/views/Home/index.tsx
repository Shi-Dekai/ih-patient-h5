import type { ExtractPublicPropTypes } from 'vue'
import { GlobalTabbar } from '@src/components/GlobalTabbar'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { HomeHeader } from '@src/views/Home/components/Header'
import { HomeSpecialServices } from '@src/views/Home/components/SpecialServices'
import Tasks from '@src/views/Home/components/Tasks'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('home')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const specialServicesVisible = import.meta.env.VITE_HOME_SPECIAL_SERVICES_VISIBLE === 'true'

export default defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <HomeHeader />
                {
                    specialServicesVisible
                        ? (
                                <GpmTabs class={bem('tabs')} shrink>
                                    <GpmTab title="任务日历">
                                        <Tasks hideTitle />
                                    </GpmTab>
                                    <GpmTab title="特色服务">
                                        <HomeSpecialServices />
                                    </GpmTab>
                                </GpmTabs>
                            )
                        : <Tasks />
                }
                <GlobalTabbar />
            </div>
        )
    },
    { name, props: componentProps },
)
