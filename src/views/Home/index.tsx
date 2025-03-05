import type { ExtractPublicPropTypes } from 'vue'
import { GlobalTabbar } from '@src/components/GlobalTabbar'
import { createNamespace } from '@src/utils/create.ts'
import { HomeHeader } from '@src/views/Home/components/Header'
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
                <GlobalTabbar />
            </div>
        )
    },
    { name, props: componentProps },
)
