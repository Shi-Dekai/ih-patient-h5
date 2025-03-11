import type { ExtractPublicPropTypes } from 'vue'
import { GpmButton, GpmPopup } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('HealthMonitorRecordPopup')

const componentProps = {
    'modelValue': Boolean,
    'icon': String,
    'title': String,
    'onUpdate:modelValue': Function,
    'onConfirm': Function,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HealthMonitorRecordPopup = defineComponent(
    (props: ComponentProps, { slots }) => {
        const value = ref(props.modelValue)

        const handleInput = (event: boolean) => {
            value.value = event
            props['onUpdate:modelValue']?.(event)
        }

        const handleConfirm = () => {
            props.onConfirm?.()
        }

        return () => (
            <GpmPopup show={value.value} onUpdate:show={handleInput} position="bottom" round>
                <div class={bem()}>
                    <p class="healthMonitorRecordPopup-title">
                        {
                            props.icon
                            && <IconCustom icon={props.icon} />
                        }
                        {' '}
                        {props.title}
                    </p>
                    <div class="healthMonitorRecordPopup-content">
                        {slots.default?.()}
                    </div>
                    <div class="healthMonitorRecordPopup-footer">
                        <GpmButton class="healthMonitorRecordPopup-footer-button healthMonitorRecordPopup-footer-cancelButton" onClick={() => handleInput(false)} type="primary" plain>取消</GpmButton>
                        <GpmButton class="healthMonitorRecordPopup-footer-button healthMonitorRecordPopup-footer-saveButton" onClick={handleConfirm} type="primary">保存</GpmButton>
                    </div>
                </div>
            </GpmPopup>
        )
    },
    { name, props: componentProps },
)
