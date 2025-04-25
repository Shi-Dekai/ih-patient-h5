import type { PopupCustomOptions } from '@src/hooks/usePopup/utils.tsx'
import { createInstance, getCurrentInstanceName, instance } from '@src/hooks/usePopup/utils.tsx'
import { toValue } from 'vue'

export const showPopupCustom = (options: PopupCustomOptions) => {
    const _name = getCurrentInstanceName(options)

    createInstance(options)
    instance[_name]!.open(toValue(options).component)
    return () => instance[_name]!.toggle(false)
}
