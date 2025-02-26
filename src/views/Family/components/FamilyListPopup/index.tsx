import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton } from '@gupo-mobile/ui'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { showConfirmDialog } from '@src/utils/dialog.ts'
import { GENDER } from '@src/utils/dict.ts'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { FamilyList } from '@src/views/Family/components/FamilyList'
import { getFamilyList } from '@src/views/Family/server'
import { defineComponent, onMounted, ref, watch } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('familyListPopup')

const componentProps = {
    defaultCurrent: Object,
    title: String,
    validateField: Boolean,
    extraParams: Object,
    getFamilyListRequest: Function,
    onClose: Function,
    onShow: Function,
    onConfirm: Function,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const FamilyListPopup = defineComponent(
    (props: ComponentProps) => {
        const currentSelect = ref({})
        const familyList = ref(null)

        const handleItemClick = (item) => {
            currentSelect.value = item
        }

        const familyListGet = async () => {
            showOverlayLoadingToast()
            const { data = [] } = await (props.getFamilyListRequest || getFamilyList)(props.extraParams)
            closeToast()
            if (data.length <= 1) {
                await showConfirmDialog({
                    title: '提示',
                    message: `您还未添加家人，请添加后再${props.title || '继续操作'}`,
                    confirmButtonText: '去添加',
                    cancelButtonText: '我知道了',
                })
                await router.push({ name: 'UserFamily' })
                return
            }
            props.onShow?.()
            familyList.value = data
            return familyList.value
        }

        const handleConfirm = async () => {
            props.onConfirm?.({ ...currentSelect.value, display_gender: GENDER.label[currentSelect.value.sex || currentSelect.value.gender] })
            props.onClose?.()
        }

        watch(() => router.currentRoute.value.path, () => {
            props.onClose?.()
        })

        onMounted(() => {
            familyListGet()
        })

        return () => (
            <div class={bem()}>
                {
                    !!familyList.value && (
                        <FamilyList
                            hideNotice
                            onlySelect
                            request={() => ({ data: familyList.value })}
                            defaultCurrent={props.defaultCurrent}
                            onItemClick={handleItemClick}
                        />
                    )
                }

                <GpmBottomButton buttons={[{ text: '确定', disabled: Object.keys(currentSelect.value).length === 0, click: handleConfirm }]} />
            </div>
        )
    },
    { name, props: componentProps },
)

export default FamilyListPopup
