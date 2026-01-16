import type { ExtractPublicPropTypes, PropType } from 'vue'
import { GpmSwitch } from '@src/components/UI'
import { computed, defineComponent } from 'vue'
import './styles.scss'

const componentProps = {
    title: {
        type: String,
        default: '',
    },
    compared: {
        type: Boolean,
        default: false,
    },
    hiddenTitleExtra: {
        type: Boolean,
        default: false,
    },
    hiddenHeader: {
        type: Boolean,
        default: false,
    },
    onUpdateCompared: {
        type: Function as PropType<(a: boolean) => void>,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const CustomCard = defineComponent(
    (props: ComponentProps, { slots }) => {
        const checked = computed({
            get: () => props.compared,
            set: val => props.onUpdateCompared?.(!!val),
        })

        return () => (
            <section class="customCard">
                { !props.hiddenHeader && (
                    <header class="customCard-header">
                        <span class="customCard-header-title">
                            { slots.title ? slots.title() : props.title }
                        </span>
                        { !props.hiddenTitleExtra && (
                            <div class="customCard-header-right">
                                { slots.headerExtra ? slots.headerExtra() : (
                                    <>
                                        <div class="customCard-header-right-contrast">对比上次</div>
                                        <GpmSwitch v-model={checked.value} active-color="#4E4EFE" inactive-color="#ddd" size="18px" />
                                    </>
                                ) }
                            </div>
                        ) }
                    </header>
                ) }
                <main class="customCard-main">
                    { slots.default ? slots.default() : null }
                </main>
            </section>
        )
    },
    { name: 'CustomCard', props: componentProps },
)
