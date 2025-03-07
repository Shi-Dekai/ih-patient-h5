import type { ExtractPublicPropTypes, PropType, VNodeChild } from 'vue'
import { GpmTitle, titleProps } from '@gupo-mobile/ui'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('GlobalCard')

const componentProps = {
    ...titleProps,
    title: titleProps.text,
    titleExtra: Function as PropType<() => VNodeChild>,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const GlobalCard = defineComponent(
    (props: ComponentProps, { slots }) => {
        return () => (
            <div class={bem()}>
                <div class={bem('title')}>
                    <GpmTitle text={props.title || props.text} size={props.size} />
                    <div class={bem('title-extra')}>
                        {props.titleExtra?.() || slots.titleExtra?.()}
                    </div>
                </div>
                <div class={bem('content')}>
                    {slots.default?.()}
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)
