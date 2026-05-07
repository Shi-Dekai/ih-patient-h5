import type { ExtractPublicPropTypes } from 'vue'
import type { MainTabKey } from './types'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent, ref } from 'vue'
import ManageApplicationApplyTab from './Tabs/Apply'
import ManageApplicationRecordTab from './Tabs/Record'
import './styles.scss'

const [name, bem] = createNamespace('HomeManageApplication')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HomeManageApplication = defineComponent(
    (props: ComponentProps) => {
        const activeMainTab = ref<MainTabKey>('apply')

        return () => (
            <section class={bem()}>
                <div class={bem('inner')}>
                    <GpmTabs
                        v-model={activeMainTab.value}
                        class={bem('tabs')}
                        line-width="1.4em"
                    >
                        <GpmTab title="纳管申请" name="apply"><ManageApplicationApplyTab /></GpmTab>

                        <GpmTab title="申请记录" name="records"><ManageApplicationRecordTab /></GpmTab>
                    </GpmTabs>
                </div>
            </section>
        )
    },
    { name, props: componentProps },
)

export default HomeManageApplication
