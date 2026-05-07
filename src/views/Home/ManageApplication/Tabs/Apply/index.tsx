import type { ExtractPublicPropTypes } from 'vue'
import type { ApplyAddressValue, ArchiveProfile } from '../../types'
import { GpmBottomButton, GpmTitle } from '@gupo-mobile/ui'
import manageTipsImage from '@src/assets/home/manage-tips.png'
import manageWaitAudioImage from '@src/assets/home/manage-wait-audio.png'
import { GpmField, GpmImage } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { closeToast, showLoadingToast, showSuccessToast, showToast } from '@src/utils/toast.ts'
import { manageApplyRecordGet, manageApplySubmit } from '@src/views/Home/server.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import ManageApplicationAreaSelector from './components/AreaSelector'

const [name, bem] = createNamespace('HomeManageApplicationApply')

const componentProps = {
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>
const phoneRegExp = /^(?:(?:\+|00)86)?1[3-9]\d{9}$/
const createDefaultAddress = (text = ''): ApplyAddressValue => ({
    text,
    curr_addr_prv_cd: '',
    curr_addr_prv_nm: '',
    curr_addr_cty_cd: '',
    curr_addr_cty_nm: '',
    curr_addr_cnty_cd: '',
    curr_addr_cnty_nm: '',
    curr_addr_twn_cd: '',
    curr_addr_twn_nm: '',
    curr_addr_vlg_cd: '',
    curr_addr_vlg_nm: '',
})

const maskIdCard = (value: string) => {
    const text = `${value || ''}`.trim()
    if (text.length < 8)
        return text || '--'
    return `${text.slice(0, 4)}**********${text.slice(-4)}`
}

const getBirthDateFromIdCard = (value: string) => {
    const text = `${value || ''}`.trim()
    if (text.length === 18) {
        return `${text.slice(6, 10)}-${text.slice(10, 12)}-${text.slice(12, 14)}`
    }
    if (text.length === 15) {
        return `19${text.slice(6, 8)}-${text.slice(8, 10)}-${text.slice(10, 12)}`
    }
    return '--'
}

export const ManageApplicationApplyTab = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        const hasPendingReview = ref(false)
        const state = reactive({
            formData: {
                phone: `${storeUser.user.phone || storeUser.user.display_phone || ''}`.trim(),
                address: createDefaultAddress([storeUser.user.province, storeUser.user.city, storeUser.user.area].filter(Boolean).join('/') || `${storeUser.user.address || ''}`.trim()),
                note: '',
            },
        })

        const archiveProfile = computed<ArchiveProfile>(() => ({
            name: `${storeUser.user.display_name || storeUser.user.name || '--'}`.trim() || '--',
            accountId: `${storeUser.user.account_id || storeUser.user.display_account_id || '--'}`.trim() || '--',
            phone: `${state.formData.phone || '--'}`.trim() || '--',
            gender: `${storeUser.user.display_gender || '--'}`.trim() || '--',
            birthDate: getBirthDateFromIdCard(`${storeUser.user.account_id || ''}`),
        }))
        const maskedAccountId = computed(() => maskIdCard(archiveProfile.value.accountId))

        const noticeText = computed(() => (
            hasPendingReview.value
                ? '您已提交申请，医生正在审核中，请耐心等待'
                : '请完善并核对个人信息，便于医生联系您哦～'
        ))
        const noticeImage = computed(() => (hasPendingReview.value ? manageWaitAudioImage : manageTipsImage))

        const validate = () => {
            if (!phoneRegExp.test(state.formData.phone)) {
                showToast({ message: '请填写正确的手机号码' })
                return false
            }
            if (!state.formData.address.curr_addr_prv_cd || !state.formData.address.curr_addr_cty_cd || !state.formData.address.curr_addr_cnty_cd) {
                showToast({ message: '请选择居住地址' })
                return false
            }
            return true
        }

        const loadPendingStatus = async () => {
            const res = await manageApplyRecordGet({
                apply_status: 0,
                page_number: 1,
                page_size: 1,
            })
            hasPendingReview.value = !!res?.data?.results?.length
        }

        const handleSubmit = async () => {
            if (!validate())
                return
            showLoadingToast()
            try {
                await manageApplySubmit({
                    age: Number(storeUser.user.age || 0),
                    apply_remark: state.formData.note,
                    curr_addr: state.formData.address.text,
                    curr_addr_cnty_cd: state.formData.address.curr_addr_cnty_cd,
                    curr_addr_cnty_nm: state.formData.address.curr_addr_cnty_nm,
                    curr_addr_cty_cd: state.formData.address.curr_addr_cty_cd,
                    curr_addr_cty_nm: state.formData.address.curr_addr_cty_nm,
                    curr_addr_prv_cd: state.formData.address.curr_addr_prv_cd,
                    curr_addr_prv_nm: state.formData.address.curr_addr_prv_nm,
                    curr_addr_twn_cd: state.formData.address.curr_addr_twn_cd,
                    curr_addr_twn_nm: state.formData.address.curr_addr_twn_nm,
                    curr_addr_vlg_cd: state.formData.address.curr_addr_vlg_cd,
                    curr_addr_vlg_nm: state.formData.address.curr_addr_vlg_nm,
                    gdr_cd: `${storeUser.user.gender ?? ''}`,
                    id_crd_no: `${storeUser.user.account_id || ''}`.trim(),
                    rsdnt_nm: `${storeUser.user.name || ''}`.trim(),
                    slf_tel_no: state.formData.phone,
                })
                closeToast()
                hasPendingReview.value = true
                showSuccessToast({ message: '提交成功' })
            } catch (error) {
                closeToast()
                throw error
            }
        }

        onMounted(loadPendingStatus)

        return () => (
            <div class={['homeManageApplication__panel', bem('panel')]}>
                <div class={['homeManageApplication__notice', bem('notice')]}>
                    <GpmImage class={['homeManageApplication__noticeBadge', bem('noticeBadge')]} src={noticeImage.value} alt="提示" />
                    <p class={['homeManageApplication__noticeText', bem('noticeText')]}>{noticeText.value}</p>
                </div>

                <div class={['homeManageApplication__formCard', bem('formCard')]}>
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly
                        inputAlign="right"
                        label="姓名"
                        modelValue={archiveProfile.value.name}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly
                        inputAlign="right"
                        label="身份证号"
                        modelValue={maskedAccountId.value}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        type="tel"
                        maxlength="11"
                        inputAlign="right"
                        label="手机号码"
                        modelValue={state.formData.phone}
                        placeholder="请输入手机号码"
                        onUpdate:modelValue={v => state.formData.phone = `${v || ''}`.trim()}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly
                        inputAlign="right"
                        label="性别"
                        modelValue={archiveProfile.value.gender}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly
                        inputAlign="right"
                        label="出生日期"
                        modelValue={archiveProfile.value.birthDate}
                    />
                    <ManageApplicationAreaSelector
                        modelValue={state.formData.address}
                        required
                        onUpdate:modelValue={value => state.formData.address = value}
                    />
                </div>

                <div class={['homeManageApplication__remark', bem('remark')]}>
                    <div class={['homeManageApplication__remarkTitle', bem('remarkTitle')]}>
                        <GpmTitle icon="task/plan" size="content" text="备注说明" />
                        <button
                            class={['homeManageApplication__remarkTip', bem('remarkTip')]}
                            type="button"
                            onClick={() => showDialog({
                                title: '备注说明',
                                message: '可补充当前健康情况、管理诉求或医生联系您的注意事项。',
                            })}
                        >
                            <IconCustom icon="error" />
                        </button>
                    </div>
                    <textarea
                        class={['homeManageApplication__textarea', bem('textarea')]}
                        value={state.formData.note}
                        maxlength={200}
                        placeholder="请输入备注"
                        onInput={event => state.formData.note = (event.target as HTMLTextAreaElement).value}
                    />
                </div>

                {!hasPendingReview.value && (
                    <div class={['homeManageApplication__footer', bem('footer')]}>
                        <GpmBottomButton buttons={[{ text: '提交', onClick: handleSubmit }]} />
                    </div>
                )}
            </div>
        )
    },
    { name, props: componentProps },
)

export default ManageApplicationApplyTab
