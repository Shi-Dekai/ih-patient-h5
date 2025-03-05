import type { ExtractPublicPropTypes } from 'vue'
import { GlobalAvatar } from '@src/components/GlobalAvatar'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('homeHeader')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HomeHeader = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <div class={bem('avatar')}>
                    <GlobalAvatar size={46} />
                </div>
                <div class={bem('info')}>
                    <em>
                        你好
                        <span class="tag">已签约</span>
                    </em>
                    <p>北京市杭州区萧山村</p>
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)
