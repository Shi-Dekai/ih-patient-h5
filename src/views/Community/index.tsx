import type { ExtractPublicPropTypes } from 'vue'
import { GlobalTabbar } from '@src/components/GlobalTabbar'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { CommunityArticles } from '@src/views/Community/Tabs/Articles'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('Community')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const Community = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GpmTabs animated sticky swipeable>
                    <GpmTab title="健康资讯">
                        <CommunityArticles />
                    </GpmTab>
                </GpmTabs>
                <GlobalTabbar />
            </div>
        )
    },
    { name, props: componentProps },
)

export default Community
