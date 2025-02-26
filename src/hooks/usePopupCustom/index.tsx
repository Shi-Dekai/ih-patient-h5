import { GpmPopup, type gpmPopupProps } from '@src/components/UI'
import { mountComponent, useExpose } from '@src/utils/component'
import { defineComponent, type ExtractPublicPropTypes, nextTick, ref, shallowRef } from 'vue'

const instance: Record<string, ComponentInstance | undefined> = {}
const unmount: Record<string, ReturnType<typeof mountComponent>['unmount']> = {}

type GpmPopupProps = ExtractPublicPropTypes<typeof gpmPopupProps>

type CustomPopupOptions = {
    component: ReturnType<typeof defineComponent>
    componentProps?: any
    delay?: boolean
    destroyAfterClose?: boolean
    multiple?: boolean
} & GpmPopupProps

export const usePopupCustom = (options: CustomPopupOptions) => {
    const { component, componentProps, delay, destroyAfterClose, multiple, ...props } = options
    const _name = multiple ? component.name : 'default'
    const createInstance = () => {
        if (!instance[_name]) {
            const { instance: _instance, unmount: _unmount } = mountComponent(
                defineComponent(() => {
                    const visible = ref(false)
                    const toggle = (e: boolean) => {
                        visible.value = e
                        if (!e && destroyAfterClose) {
                            setTimeout(
                                () => {
                                    instance[_name] = undefined
                                    unmount[_name]()
                                },
                                Number(options.duration || 0.3) * 1000,
                            )
                        }
                    }
                    const MyComponent = shallowRef<CustomPopupOptions['component']>()
                    const popupProps = shallowRef<GpmPopupProps>()
                    useExpose({
                        open: (renderComponent: CustomPopupOptions['component'], props: GpmPopupProps) => {
                            toggle(true)
                            if (delay && !MyComponent.value) nextTick(() => toggle(false))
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
            )
            instance[_name] = _instance
            unmount[_name] = _unmount
        }
    }

    return {
        showPopup: () => {
            createInstance()
            instance[_name]!.open(component, props)
        },
        closePopup: () => instance[_name]!.toggle(false),
    }
}
