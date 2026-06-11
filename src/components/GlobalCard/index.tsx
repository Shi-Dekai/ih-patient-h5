import type { ExtractPublicPropTypes, PropType, VNodeChild } from 'vue'
import { GpmTitle, titleProps } from '@gupo-mobile/ui'
import { createNamespace } from '@src/utils/create.ts'
import { computed, defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('GlobalCard')

const componentProps = {
    ...titleProps,
    title: titleProps.text,
    border: Boolean,
    colorful: Boolean,
    pure: Boolean,
    titleExtra: Function as PropType<() => VNodeChild>,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const GlobalCard = defineComponent(
    (props: ComponentProps, { slots }) => {
        const titleRender = computed(() => props.title || props.text)
        const titleExtraRender = computed(() => props.titleExtra?.() || slots.titleExtra?.())
        const hasHeader = computed(() => titleRender.value || titleExtraRender.value)
        return () => (
            <div class={bem({ border: props.border, colorful: props.colorful, pure: props.pure })}>
                {
                    hasHeader.value && (
                        <div class={bem('title')}>
                            <GpmTitle text={titleRender.value} size={props.size} />
                            <div class={bem('title-extra')}>
                                {titleExtraRender.value}
                            </div>
                        </div>
                    )
                }
                <div class={bem('content', { noHeader: !hasHeader.value })}>
                    {slots.default?.()}
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)
