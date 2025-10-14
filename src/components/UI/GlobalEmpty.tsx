import type { EmptyProps } from 'vant'
import type { ExtractPropTypes, ExtractPublicPropTypes } from 'vue'
import { getImageUrl } from '@src/utils'
import { createNamespace } from '@src/utils/create'
import { Empty } from 'vant'
import { defineComponent } from 'vue'
import './styles.scss'

const componentProps = {
    customImg: String,
    imgExt: String,
    title: String,
    description: String,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps> & Partial<EmptyProps>

const [name, bem] = createNamespace('gpmEmpty')

export const GlobalEmpty = defineComponent(
    (props: ComponentProps, { attrs, slots }) => {
        const _allProps: ExtractPropTypes<typeof Empty> = { ...props, ...attrs }
        if (props.customImg) {
            _allProps.image = getImageUrl(`empty/${props.customImg}.${props.imgExt || 'svg'}`)
            _allProps.class = 'customEmpty'
        }
        const { description, ...allProps } = _allProps
        return () => (
            <Empty class={bem()} {...allProps}>
                {!!props.title && <p class={bem('title')}>{ props.title }</p>}
                {!!props.description && <p class={bem('description')}>{ props.description }</p>}
                <div class={bem('extra')}>
                    { slots.default?.() }
                </div>
            </Empty>
        )
    },
    { name, props: componentProps },
)
