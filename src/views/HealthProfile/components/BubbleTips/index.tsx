import type { ExtractPublicPropTypes } from 'vue'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent, ref } from 'vue'
import './styles.scss'

const componentProps = {
    text: {
        type: String,
        required: true,
    },
    typeIndex: {
        type: Number,
        required: true,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const BubbleTips = defineComponent(
    (props: ComponentProps) => {
        const visible = ref(true)

        return () => visible.value
            ? (
                    <div class={`bubbleTips item${props.typeIndex}`}>
                        {props.text}
                        <IconCustom icon="close-circle" onClick={() => (visible.value = false)} />
                    </div>
                ) : <div />
    },
    { name: 'BubbleTips', props: componentProps },
)
