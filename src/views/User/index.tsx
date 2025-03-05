import type { ExtractPublicPropTypes } from 'vue'
import { GpmTitle } from '@gupo-mobile/ui'
import { GlobalAvatar } from '@src/components/GlobalAvatar'
import { GlobalTabbar } from '@src/components/GlobalTabbar'
import { createNamespace } from '@src/utils/create'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('user')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        return () => (
            <section class={bem()}>
                <div class={bem('info')}>
                    <div class={bem('info-avatar')}>
                        <GlobalAvatar />
                    </div>
                    <div class={bem('info-text')}>
                        <GpmTitle size="subtitle">你好</GpmTitle>
                        <p>
                            男 26 岁
                        </p>
                    </div>
                </div>
                <GlobalTabbar />
            </section>
        )
    },
    { name, props: componentProps },
)
