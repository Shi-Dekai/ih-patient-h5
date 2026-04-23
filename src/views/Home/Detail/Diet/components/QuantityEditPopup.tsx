import type { BemFn } from '../types'
import { GpmPopup } from '@src/components/UI'

interface QuantityEditPopupProps {
    bem: BemFn
    show: boolean
    title: string
    quantity: string
    onClose: () => void
    onQuantityChange: (value: string) => void
    onSubmit: () => void
}

export const QuantityEditPopup = (props: QuantityEditPopupProps) => (
    <GpmPopup show={props.show} position="bottom" round onUpdate:show={show => !show && props.onClose()}>
        <div class={props.bem('popup')}>
            <div class={props.bem('popupHeader')}>
                <span>{props.title}</span>
                <button class={props.bem('popupClose')} type="button" onClick={props.onClose}>×</button>
            </div>
            <div class={props.bem('quantityForm')}>
                <div class={props.bem('quantityField')}>
                    <span class={props.bem('quantityLabel')}>数量</span>
                    <input
                        class={props.bem('quantityInput')}
                        value={props.quantity}
                        type="number"
                        min="1"
                        step="1"
                        placeholder="请输入数量"
                        onInput={(event) => {
                            props.onQuantityChange((event.target as HTMLInputElement).value)
                        }}
                    />
                </div>
            </div>
            <button class={props.bem('popupSubmit')} type="button" onClick={props.onSubmit}>保存</button>
        </div>
    </GpmPopup>
)

export default QuantityEditPopup
