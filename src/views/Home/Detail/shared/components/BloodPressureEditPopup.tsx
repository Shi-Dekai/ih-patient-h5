import { GpmButton, GpmPopup } from '@src/components/UI'
import { sanitizeIntegerInput } from '@src/views/Home/Detail/shared/utils/form.ts'

interface BloodPressureEditPopupProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    show: boolean
    systolicPressure: string
    diastolicPressure: string
    onSystolicChange: (value: string) => void
    onDiastolicChange: (value: string) => void
    onClose: () => void
    onSubmit: () => void
}

export const BloodPressureEditPopup = (props: BloodPressureEditPopupProps) => (
    <GpmPopup show={props.show} position="bottom" round onUpdate:show={() => props.onClose()}>
        <div class={props.bem('popup')}>
            <div class={props.bem('popupHeader')}>
                <span>血压记录</span>
                <button class={props.bem('popupClose')} type="button" onClick={props.onClose}>×</button>
            </div>
            <div class={props.bem('popupGrid')}>
                <div class={props.bem('popupValueCard')}>
                    <div class={props.bem('popupValueLabel')}>收缩压（高压）</div>
                    <div class={props.bem('popupValueInputWrap')}>
                        <input
                            class={props.bem('popupValueInput')}
                            inputmode="numeric"
                            type="number"
                            value={props.systolicPressure}
                            onInput={event => props.onSystolicChange(sanitizeIntegerInput(`${(event.target as HTMLInputElement).value || ''}`))}
                        />
                        <span class={props.bem('popupValueUnit')}>mmHg</span>
                    </div>
                </div>
                <div class={props.bem('popupValueCard')}>
                    <div class={props.bem('popupValueLabel')}>舒张压（低压）</div>
                    <div class={props.bem('popupValueInputWrap')}>
                        <input
                            class={props.bem('popupValueInput')}
                            inputmode="numeric"
                            type="number"
                            value={props.diastolicPressure}
                            onInput={event => props.onDiastolicChange(sanitizeIntegerInput(`${(event.target as HTMLInputElement).value || ''}`))}
                        />
                        <span class={props.bem('popupValueUnit')}>mmHg</span>
                    </div>
                </div>
            </div>
            <div class={props.bem('popupTip')}>
                <div class={props.bem('popupTipTitle')}>温馨提示</div>
                <div>收缩压（高压）输入范围：40-220mmHg</div>
                <div>舒张压（低压）输入范围：40-120mmHg</div>
            </div>
            <GpmButton class={props.bem('popupSubmit')} type="primary" onClick={props.onSubmit}>保存</GpmButton>
        </div>
    </GpmPopup>
)

export default BloodPressureEditPopup
