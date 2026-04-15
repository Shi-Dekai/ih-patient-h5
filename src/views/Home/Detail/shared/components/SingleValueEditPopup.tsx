import { GpmButton, GpmPopup } from '@src/components/UI'
import { sanitizeDecimalInput } from '@src/views/Home/Detail/shared/utils/form.ts'

interface SingleValueEditPopupProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    show: boolean
    title: string
    value: string
    unit: string
    step?: string
    onValueChange: (value: string) => void
    onClose: () => void
    onSubmit: () => void
}

export const SingleValueEditPopup = (props: SingleValueEditPopupProps) => (
    <GpmPopup show={props.show} position="bottom" round onUpdate:show={() => props.onClose()}>
        <div class={props.bem('popup')}>
            <div class={props.bem('popupHeader')}>
                <span>{props.title}</span>
                <button class={props.bem('popupClose')} type="button" onClick={props.onClose}>×</button>
            </div>
            <div class={props.bem('popupSingleField')}>
                <div class={props.bem('popupSingleInputWrap')}>
                    <input
                        class={props.bem('popupSingleInput')}
                        inputmode="decimal"
                        type="number"
                        step={props.step || '0.1'}
                        value={props.value}
                        onInput={(event) => {
                            const nextValue = `${(event.target as HTMLInputElement).value || ''}`
                            props.onValueChange(sanitizeDecimalInput(nextValue))
                        }}
                    />
                    <span class={props.bem('popupSingleUnit')}>{props.unit}</span>
                </div>
            </div>
            <GpmButton class={props.bem('popupSubmit')} type="primary" onClick={props.onSubmit}>保存</GpmButton>
        </div>
    </GpmPopup>
)

export default SingleValueEditPopup
