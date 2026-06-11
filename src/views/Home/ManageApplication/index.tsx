import type { ExtractPublicPropTypes } from 'vue'
import type { MainTabKey } from './types'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { computed, defineComponent, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import ManageApplicationApplyTab from './Tabs/Apply'
import ManageApplicationRecordTab from './Tabs/Record'
import './styles.scss'

const [name, bem] = createNamespace('HomeManageApplication')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HomeManageApplication = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const getMainTabFromRoute = (): MainTabKey => route.query.tab === 'records' ? 'records' : 'apply'
        const activeMainTab = ref<MainTabKey>(getMainTabFromRoute())
        const isNotAuth = computed(() => !!route.query.notAuth)
        watch(() => route.query.tab, () => activeMainTab.value = getMainTabFromRoute())

        return () => (
            <section class={bem()}>
                <div class={bem('inner')}>
                    {isNotAuth.value
                        ? <ManageApplicationApplyTab notAuth />
                        : (
                                <GpmTabs
                                    active={activeMainTab.value}
                                    onUpdate:active={(value: MainTabKey) => activeMainTab.value = value}
                                    class={bem('tabs')}
                                    line-width="1.4em"
                                >
                                    <GpmTab title="纳管申请" name="apply"><ManageApplicationApplyTab /></GpmTab>

                                    <GpmTab title="申请记录" name="records"><ManageApplicationRecordTab /></GpmTab>
                                </GpmTabs>
                            )}
                </div>
            </section>
        )
    },
    { name, props: componentProps },
)

export default HomeManageApplication
