import { GpmButton, GpmPopup, GpmTimePicker } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent, ref, watch } from 'vue'

const [, bem] = createNamespace('TaskDetailBloodPressure')

export const TimePickerPopup = defineComponent(
    (props: { show: boolean, modelValue: number[], onClose: () => void, onConfirm: (value: number[]) => void }) => {
        const currentValue = ref<number[]>([...props.modelValue])

        watch(() => props.modelValue, (value) => {
            currentValue.value = [...value]
        })

        return () => (
            <GpmPopup show={props.show} position="bottom" round onUpdate:show={show => !show && props.onClose()}>
                <div class={bem('timePopup')}>
                    <div class={bem('popupHeader')}>
                        <span>选择时间</span>
                        <button class={bem('popupClose')} type="button" onClick={props.onClose}>×</button>
                    </div>
                    <div class={bem('timePopupPicker')}>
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
                    <GpmButton class={bem('popupSubmit')} type="primary" onClick={() => props.onConfirm(currentValue.value)}>确定</GpmButton>
                </div>
            </GpmPopup>
        )
    },
    { props: ['show', 'modelValue', 'onClose', 'onConfirm'] },
)

export default TimePickerPopup
