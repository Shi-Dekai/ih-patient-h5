import type { gpmPopupProps } from '@src/components/UI'
import type { Component, DefineComponent, ExtractPublicPropTypes, FunctionalComponent, MaybeRefOrGetter } from 'vue'
import { GpmPopup } from '@src/components/UI'
import { mountComponent, useExpose } from '@src/utils/component.ts'
import { defineComponent, nextTick, ref, shallowRef, toValue } from 'vue'

export const instance: Record<PropertyKey, ComponentInstance | undefined> = {}
export const unmount: Record<PropertyKey, ReturnType<typeof mountComponent>['unmount']> = {}

type GpmPopupProps = ExtractPublicPropTypes<typeof gpmPopupProps>
export type ExtractComponentProps<C> =
    C extends abstract new (...a: any) => { $props: infer P } ? P
        : C extends DefineComponent<infer P, any, any, any, any, any, any, any> ? P
            : C extends FunctionalComponent<infer P> ? P
                : C extends { __propDef: { props: infer P } } ? P
                    : never
export type _PopupCustomOptions<T extends Component = Component> = {
    component: T
    componentProps?: ExtractComponentProps<T>
    destroyAfterClose?: boolean
    componentSlots?: Record<PropertyKey, (...args: any[]) => Component>
    delay?: boolean
    multipleKey?: PropertyKey
    extraComponentProps?: PropertyKey
    poppable?: boolean
} & GpmPopupProps

export type PopupCustomOptions<T extends Component = Component> = MaybeRefOrGetter<_PopupCustomOptions<T>>

export const getCurrentInstanceName = (options: PopupCustomOptions) => toValue(options).multipleKey || toValue(options).component.name || 'default'

export const createInstance = (options: PopupCustomOptions) => {
    const { component, componentProps, destroyAfterClose, delay, poppable, multipleKey, ...restPopupProps } = toValue(options)
    const _name = getCurrentInstanceName(options)
    if (!instance[_name]) {
        const { instance: _instance, unmount: _unmount } = mountComponent(
            defineComponent(() => {
                const visible = ref(false)
                const toggle = (e: boolean) => {
                    visible.value = e
                    if (!e && (!toValue(options).multipleKey || toValue(options).destroyAfterClose)) {
                        setTimeout(
                            () => {
                                instance[_name] = undefined
                                unmount[_name]()
                            },
                            Number(restPopupProps.duration || 0.3) * 1000,
                        )
                    }
                }
                const MyComponent = shallowRef<_PopupCustomOptions['component']>()
                const _extraComponentProps = ref({})
                useExpose({
                    open: (renderComponent: _PopupCustomOptions['component'], extraComponentProps: Record<PropertyKey, any>) => {
                        if (!delay || MyComponent.value) {
                            poppable ? toggle(true) : setTimeout(() => toggle(true))
                        }
                        _extraComponentProps.value = extraComponentProps || {}
                        if (MyComponent.value === renderComponent)
                            return
                        MyComponent.value = renderComponent
                    },
                    toggle,
                })
                const MyComponentRender = (props?: Record<any, any>) => !!MyComponent.value && <MyComponent.value {...props} onUpdatePopup={toggle} {...toValue(options).componentProps} v-slots={toValue(options).componentSlots} {..._extraComponentProps.value} />
                return () => (
                    poppable === false
                        ? MyComponentRender({
                                'show': visible.value,
                                'onUpdate:show': toggle,
                            })
                        : (
                                <GpmPopup round position="bottom" show={visible.value} onUpdate:show={toggle} {...restPopupProps}>
                                    {MyComponentRender()}
                                </GpmPopup>
                            )
                )
            }),
        )
        instance[_name] = _instance
        unmount[_name] = _unmount
    }
}
