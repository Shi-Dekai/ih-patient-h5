import { GpmButton, GpmPopup, GpmTimePicker } from '@src/components/UI'
import { defineComponent, ref, watch } from 'vue'

interface TimePickerPopupProps {
    show: boolean
    modelValue: number[]
    bem: (element?: string, mods?: Record<string, boolean>) => string
    onClose: () => void
    onConfirm: (value: number[]) => void
}

export const TimePickerPopup = defineComponent(
    (props: TimePickerPopupProps) => {
        const currentValue = ref<number[]>([...props.modelValue])

        watch(() => props.modelValue, (value) => {
            currentValue.value = [...value]
        })

        return () => (
            <GpmPopup show={props.show} position="bottom" round onUpdate:show={show => !show && props.onClose()}>
                <div class={props.bem('timePopup')}>
                    <div class={props.bem('popupHeader')}>
                        <span>选择时间</span>
                        <button class={props.bem('popupClose')} type="button" onClick={props.onClose}>×</button>
                    </div>
                    <div class={props.bem('timePopupPicker')}>
                        <GpmTimePicker
                            v-model={currentValue.value}
                            show-toolbar={false}
                            columns-type={['hour', 'minute', 'second']}
                            formatter={(type, option) => {
                                if (type === 'hour')
                                    option.text += '时'
                                if (type === 'minute')
                                    option.text += '分'
                                if (type === 'second')
                                    option.text += '秒'
                                return option
                            }}
                        />
                    </div>
                    <GpmButton class={props.bem('popupSubmit')} type="primary" onClick={() => props.onConfirm(currentValue.value)}>确定</GpmButton>
                </div>
            </GpmPopup>
        )
    },
    { props: ['show', 'modelValue', 'bem', 'onClose', 'onConfirm'] },
)

export default TimePickerPopup
