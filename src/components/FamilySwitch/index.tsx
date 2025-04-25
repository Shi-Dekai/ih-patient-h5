import type { ExtractPublicPropTypes } from 'vue'
import { usePopupCustom } from '@src/hooks/usePopup/custom'
import { createNamespace } from '@src/utils/create.ts'
import { FamilyListPopup } from '@src/views/Family/components/FamilyListPopup'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('familySwitch')

const componentProps = {
    text: String,
    simple: Boolean,
    validateField: Boolean,
    title: String,
    defaultCurrent: Object,
    extraParams: Object,
    getFamilyListRequest: Function,
    onConfirm: Function,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const FamilySwitch = defineComponent(
    (props: ComponentProps) => {
        const { showPopup } = usePopupCustom({
            component: FamilyListPopup,
            componentProps: {
                defaultCurrent: props.defaultCurrent,
                title: props.title,
                validateField: props.validateField,
                extraParams: props.extraParams,
                getFamilyListRequest: props.getFamilyListRequest,
                onConfirm: props.onConfirm,
            },
            delay: true,
            destroyAfterClose: true,
        })
        return () => (
            <button
                class={bem({ simple: props.simple })}
                onClick={() => {
                    showPopup()
                }}
            >
                {props.simple ? <IconCustom icon="family/switch" /> : (
                    <>
                        <span>{props.text || '切换家人'}</span>
                        {' '}
                        <IconCustom icon="family/switch_round2" />
                    </>
                )}
            </button>
        )
    },
    { name, props: componentProps },
)

export default FamilySwitch
