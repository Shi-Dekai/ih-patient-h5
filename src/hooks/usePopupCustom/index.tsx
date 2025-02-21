import { GpmPopup, type gpmPopupProps } from '@src/components/UI'
import { mountComponent, useExpose } from '@src/utils/component'
import { defineComponent, type ExtractPublicPropTypes, ref, shallowRef } from 'vue'

let instance: ComponentInstance | undefined
let unmount: ReturnType<typeof mountComponent>['unmount']

type GpmPopupProps = ExtractPublicPropTypes<typeof gpmPopupProps>
type CustomPopupOptions = { component: () => ReturnType<typeof defineComponent>, componentProps?: any, delay?: boolean, destroyAfterClose?: boolean } & GpmPopupProps

export const usePopupCustom = (options: CustomPopupOptions) => {
    const { component, componentProps, delay, destroyAfterClose, ...props } = options

    if (!instance) {
        ({ instance, unmount } = mountComponent(
            defineComponent(() => {
                const visible = ref(false)
                const toggle = (e: boolean) => {
                    visible.value = e
                    if (!e && destroyAfterClose) {
                        setTimeout(
                            () => {
                                instance = undefined
                                unmount()
                            },
                            Number(options.duration || 0.3) * 1000,
                        )
                    }
                }
                const MyComponent = shallowRef<CustomPopupOptions['component']>()
                const popupProps = shallowRef<GpmPopupProps>()
                useExpose({
                    open: (renderComponent: CustomPopupOptions['component'], props: GpmPopupProps) => {
                        if (!delay) toggle(true)
                        if (MyComponent.value === renderComponent)
                            return
                        MyComponent.value = renderComponent
                        popupProps.value = props
                    },
                    toggle,
                })
                return () => (
                    <GpmPopup position="bottom" show={visible.value} onUpdate:show={toggle} {...popupProps.value}>
                        {MyComponent.value && <MyComponent.value onUpdatePopup={(value: boolean) => visible.value = value} {...componentProps} />}
                    </GpmPopup>
                )
            }),
        ))
    }

    return {
        showPopup: () => instance!.open(component, props),
        closePopup: () => instance!.toggle(false),
    }
}
