import type { ExtractPublicPropTypes } from 'vue'
import { GpmActionSheet, GpmButton, GpmFloatingBubble, GpmPopup } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { closeToast, showFailToast, showLoadingToast, showSuccessToast } from '@src/utils/toast.ts'
import { sanitizeDecimalInput, sanitizeIntegerInput } from '@src/views/Home/Detail/shared/utils/form.ts'
import { residentArchiveUpdateInfo } from '@src/views/User/HealthArchive/server.ts'
import { computed, defineComponent, reactive, ref } from 'vue'
import './styles.scss'

type RecordType = 'weight' | 'bloodPressure'

const [name, bem] = createNamespace('UserHealthArchiveRecordEntry')

const componentProps = {
    onSaved: Function,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const RECORD_ACTIONS: Array<{ name: string, type: RecordType }> = [
    { name: '体重', type: 'weight' },
    { name: '血压', type: 'bloodPressure' },
]

const getDefaultBubbleOffset = () => {
    if (typeof window === 'undefined') {
        return { x: 304, y: 560 }
    }

    return {
        x: Math.max(window.innerWidth - 72, 12),
        y: Math.max(window.innerHeight - 140, 12),
    }
}

export const ArchiveRecordEntry = defineComponent(
    (props: ComponentProps) => {
        const actionSheetVisible = ref(false)
        const recordPopupVisible = ref(false)
        const activeRecordType = ref<RecordType>('weight')
        const bubbleOffset = ref(getDefaultBubbleOffset())
        const formData = reactive({
            height: '',
            weight: '',
            systolicPressure: '',
            diastolicPressure: '',
        })

        const recordPopupTitle = computed(() => activeRecordType.value === 'weight' ? '体重记录' : '血压记录')

        const openRecordPopup = (type: RecordType) => {
            activeRecordType.value = type
            actionSheetVisible.value = false
            recordPopupVisible.value = true
        }

        const validateRecordForm = () => {
            const requiredItems = activeRecordType.value === 'weight'
                ? [
                        { value: formData.height, name: '身高' },
                        { value: formData.weight, name: '体重' },
                    ]
                : [
                        { value: formData.systolicPressure, name: '收缩压（高压）' },
                        { value: formData.diastolicPressure, name: '舒张压（低压）' },
                    ]

            const emptyItem = requiredItems.find(item => !item.value.trim())
            if (emptyItem) {
                showFailToast(`请输入${emptyItem.name}`)
                return false
            }

            return true
        }

        const submitRecord = async () => {
            if (!validateRecordForm())
                return

            const attributes = activeRecordType.value === 'weight'
                ? {
                        height_arr_height: formData.height.trim(),
                        weight_arr_weight: formData.weight.trim(),
                    }
                : {
                        stlc_prs_rcd_stlc_prs: formData.systolicPressure.trim(),
                        dtlc_prs_rcd_dtlc_prs: formData.diastolicPressure.trim(),
                    }

            showLoadingToast()
            try {
                await residentArchiveUpdateInfo({ attributes })
            } catch (error) {
                closeToast()
                throw error
            }

            recordPopupVisible.value = false
            closeToast()
            await props.onSaved?.()
            showSuccessToast('保存成功')
        }

        return () => (
            <>
                <GpmFloatingBubble
                    v-model:offset={bubbleOffset.value}
                    icon="plus"
                    axis="xy"
                    class={bem('bubble')}
                    onClick={() => (actionSheetVisible.value = true)}
                />
                <GpmActionSheet
                    v-model:show={actionSheetVisible.value}
                    actions={RECORD_ACTIONS}
                    cancel-text="取消"
                    close-on-click-action
                    onSelect={(action: { type: RecordType }) => openRecordPopup(action.type)}
                />
                <GpmPopup show={recordPopupVisible.value} position="bottom" round onUpdate:show={() => (recordPopupVisible.value = false)}>
                    <div class={bem('popup')}>
                        <div class={bem('popupHeader')}>
                            <span>{recordPopupTitle.value}</span>
                            <button class={bem('popupClose')} type="button" onClick={() => (recordPopupVisible.value = false)}>×</button>
                        </div>
                        <div class={bem('popupGrid')}>
                            {activeRecordType.value === 'weight' ? (
                                <>
                                    <div class={bem('popupValueCard')}>
                                        <div class={bem('popupValueLabel')}>身高</div>
                                        <div class={bem('popupValueInputWrap')}>
                                            <input
                                                class={bem('popupValueInput')}
                                                inputmode="decimal"
                                                type="number"
                                                value={formData.height}
                                                onInput={event => (formData.height = sanitizeDecimalInput(`${(event.target as HTMLInputElement).value || ''}`))}
                                            />
                                            <span class={bem('popupValueUnit')}>cm</span>
                                        </div>
                                    </div>
                                    <div class={bem('popupValueCard')}>
                                        <div class={bem('popupValueLabel')}>体重</div>
                                        <div class={bem('popupValueInputWrap')}>
                                            <input
                                                class={bem('popupValueInput')}
                                                inputmode="decimal"
                                                type="number"
                                                value={formData.weight}
                                                onInput={event => (formData.weight = sanitizeDecimalInput(`${(event.target as HTMLInputElement).value || ''}`))}
                                            />
                                            <span class={bem('popupValueUnit')}>kg</span>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div class={bem('popupValueCard')}>
                                        <div class={bem('popupValueLabel')}>收缩压（高压）</div>
                                        <div class={bem('popupValueInputWrap')}>
                                            <input
                                                class={bem('popupValueInput')}
                                                inputmode="numeric"
                                                type="number"
                                                value={formData.systolicPressure}
                                                onInput={event => (formData.systolicPressure = sanitizeIntegerInput(`${(event.target as HTMLInputElement).value || ''}`))}
                                            />
                                            <span class={bem('popupValueUnit')}>mmHg</span>
                                        </div>
                                    </div>
                                    <div class={bem('popupValueCard')}>
                                        <div class={bem('popupValueLabel')}>舒张压（低压）</div>
                                        <div class={bem('popupValueInputWrap')}>
                                            <input
                                                class={bem('popupValueInput')}
                                                inputmode="numeric"
                                                type="number"
                                                value={formData.diastolicPressure}
                                                onInput={event => (formData.diastolicPressure = sanitizeIntegerInput(`${(event.target as HTMLInputElement).value || ''}`))}
                                            />
                                            <span class={bem('popupValueUnit')}>mmHg</span>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                        <GpmButton class={bem('popupSubmit')} type="primary" onClick={submitRecord}>保存</GpmButton>
                    </div>
                </GpmPopup>
            </>
        )
    },
    { name, props: componentProps },
)

export default ArchiveRecordEntry
