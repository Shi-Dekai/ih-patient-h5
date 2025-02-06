import { GpmPopup, gpmPopupProps } from '@src/components/UI'
import { defineComponent, ref } from 'vue'

export const usePopup = (): {
    showPopup: () => void
    closePopup: () => void
    Popup: ReturnType<typeof defineComponent>
} => {
    const visible = ref(false)
    return {
        showPopup: () => (visible.value = true),
        closePopup: () => (visible.value = false),
        Popup: defineComponent({
            props: gpmPopupProps,
            setup(props, context) {
                return () => (
                    <GpmPopup {...{ ...props, ...context.attrs }} show={visible.value} onUpdate:show={e => (visible.value = e)}>
                        {context.slots.default?.()}
                    </GpmPopup>
                )
            },
        }),
    }
}
