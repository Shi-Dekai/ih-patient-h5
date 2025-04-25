import type { PopupCustomOptions } from '@src/hooks/usePopup/utils.tsx'
import { createInstance, getCurrentInstanceName, instance } from '@src/hooks/usePopup/utils.tsx'
import { toValue } from 'vue'

export const usePopupCustom = (options: PopupCustomOptions) => {
    const _name = getCurrentInstanceName(options)

    return {
        showPopup: (extraComponentProps?: Record<PropertyKey, any>) => {
            createInstance(options)
            instance[_name]!.open(toValue(options).component, extraComponentProps)
        },
        closePopup: () => instance[_name]!.toggle(false),
    }
}
