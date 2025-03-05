import type { ExtractPublicPropTypes } from 'vue'
import imageHomeHealthFiles from '@src/assets/home/healthFiles.png'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('homeBanner')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HomeBanner = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <img onClick={() => router.push({ name: 'HealthFiles' })} src={imageHomeHealthFiles} alt="健康档案" />
            </div>
        )
    },
    { name, props: componentProps },
)

export default HomeBanner
