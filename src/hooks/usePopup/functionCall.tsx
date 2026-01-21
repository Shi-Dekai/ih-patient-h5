import type { PopupCustomOptions } from '@src/hooks/usePopup/utils.tsx'
import type { Component } from 'vue'
import { createInstance, getCurrentInstanceName, instance } from '@src/hooks/usePopup/utils.tsx'
import { toValue } from 'vue'

export const showPopupCustom = <T extends Component>(options: PopupCustomOptions<T>) => {
    const _name = getCurrentInstanceName(options)

    createInstance(options)
    instance[_name]!.open(toValue(options).component)
    return () => instance[_name]!.toggle(false)
}
