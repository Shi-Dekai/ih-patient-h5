import type { ExtractPublicPropTypes } from 'vue'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('CommunityDetail')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const CommunityDetail = defineComponent(
    (props: ComponentProps) => {
        return () => <div class={bem()}></div>
    },
    { name, props: componentProps },
)

export default CommunityDetail
