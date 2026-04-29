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

export default defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <HomeHeader />
                <GpmTabs class={bem('tabs')}>
                    <GpmTab title="任务日历">
                        <Tasks />
                    </GpmTab>
                    <GpmTab title="特色服务">
                        <HomeSpecialServices />
                    </GpmTab>
                </GpmTabs>
                <GlobalTabbar />
            </div>
        )
    },
    { name, props: componentProps },
)
