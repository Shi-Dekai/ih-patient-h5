import type { ExtractPublicPropTypes } from 'vue'
import type { ApplyAddressValue, ArchiveProfile } from '../../types'
import { GpmBottomButton, GpmTitle } from '@gupo-mobile/ui'
import manageTipsImage from '@src/assets/home/manage-tips.png'
import manageWaitAudioImage from '@src/assets/home/manage-wait-audio.png'
import { GpmField, GpmImage } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { getIDCardAge } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { GENDER } from '@src/utils/dict.ts'
import { dayjs } from '@src/utils/time.ts'
import { closeToast, showLoadingToast, showSuccessToast, showToast } from '@src/utils/toast.ts'
import { manageApplyRecordGet, manageApplySubmit } from '@src/views/Home/server.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import ManageApplicationAreaSelector from './components/AreaSelector'

const [name, bem] = createNamespace('HomeManageApplicationApply')

const componentProps = {
    notAuth: {
        type: Boolean,
        default: false,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>
const phoneRegExp = /^(?:(?:\+|00)86)?1[3-9]\d{9}$/
const idCardRegExp = /^(?:\d{15}|\d{17}[\dX])$/i
const birthDateRegExp = /^\d{4}-\d{2}-\d{2}$/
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

const getGenderCode = (value: string | number) => {
    const text = `${value || ''}`.trim()

    if (!text)
        return ''
    if (text === GENDER.MAN || text === '男')
        return GENDER.MAN
    if (text === GENDER.FEMALE || text === '女')
        return GENDER.FEMALE
    return ''
}

const getAgeFromBirthDate = (value: string) => {
    if (!birthDateRegExp.test(value))
        return 0

    const birthDate = dayjs(value)
    if (!birthDate.isValid())
        return 0

    return dayjs().diff(birthDate, 'year')
}

export const ManageApplicationApplyTab = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        const hasPendingReview = ref(false)
        const state = reactive({
            formData: {
                name: props.notAuth ? '' : `${storeUser.user.display_name || storeUser.user.name || ''}`.trim(),
                accountId: props.notAuth ? '' : `${storeUser.user.account_id || storeUser.user.display_account_id || ''}`.trim(),
                phone: props.notAuth ? '' : `${storeUser.user.phone || storeUser.user.display_phone || ''}`.trim(),
                gender: props.notAuth ? '' : `${storeUser.user.display_gender || ''}`.trim(),
                birthDate: props.notAuth ? '' : getBirthDateFromIdCard(`${storeUser.user.account_id || ''}`).replace('--', ''),
                address: createDefaultAddress(),
                note: '',
            },
        })

        const archiveProfile = computed<ArchiveProfile>(() => ({
            name: `${state.formData.name || '--'}`.trim() || '--',
            accountId: `${state.formData.accountId || '--'}`.trim() || '--',
            phone: `${state.formData.phone || '--'}`.trim() || '--',
            gender: `${state.formData.gender || '--'}`.trim() || '--',
            birthDate: `${state.formData.birthDate || '--'}`.trim() || '--',
        }))
        const submitProfile = computed(() => ({
            name: props.notAuth ? state.formData.name.trim() : `${storeUser.user.real_name || ''}`.trim(),
            accountId: props.notAuth ? state.formData.accountId.trim() : `${storeUser.user.account_id || ''}`.trim(),
            phone: props.notAuth ? state.formData.phone.trim() : `${storeUser.user.phone || ''}`.trim(),
            gender: props.notAuth ? getGenderCode(state.formData.gender) : getGenderCode(storeUser.user.gender || ''),
        }))
        const maskedAccountId = computed(() => maskIdCard(archiveProfile.value.accountId))
        const displayAccountId = computed(() => (props.notAuth ? state.formData.accountId : maskedAccountId.value))

        const noticeText = computed(() => (
            hasPendingReview.value
                ? '您已提交申请，医生正在审核中，请耐心等待'
                : '请完善并核对个人信息，便于医生联系您哦～'
        ))
        const noticeImage = computed(() => (hasPendingReview.value ? manageWaitAudioImage : manageTipsImage))

        const validate = () => {
            if (!submitProfile.value.name) {
                showToast({ message: '请输入姓名' })
                return false
            }
            if (!idCardRegExp.test(submitProfile.value.accountId)) {
                showToast({ message: '请输入正确的身份证号' })
                return false
            }
            if (!phoneRegExp.test(submitProfile.value.phone)) {
                showToast({ message: '请填写正确的手机号码' })
                return false
            }
            if (!submitProfile.value.gender) {
                showToast({ message: '请输入性别' })
                return false
            }
            if (!birthDateRegExp.test(state.formData.birthDate) || !dayjs(state.formData.birthDate).isValid()) {
                showToast({ message: '请输入正确的出生日期，格式为YYYY-MM-DD' })
                return false
            }
            if (!state.formData.address.curr_addr_prv_cd || !state.formData.address.curr_addr_cty_cd || !state.formData.address.curr_addr_cnty_cd) {
                showToast({ message: '请选择居住地址' })
                return false
            }
            return true
        }

        const loadPendingStatus = async () => {
            if (props.notAuth || !storeUser.token)
                return

            const res = await manageApplyRecordGet({
                apply_status: 0,
                page_number: 1,
                page_size: 1,
                c_user_id: storeUser.user.account_id,
                name: storeUser.user.real_name,
            })
            hasPendingReview.value = !!res?.data?.results?.length
        }

        const handleSubmit = async () => {
            if (!validate())
                return
            showLoadingToast()
            await manageApplySubmit({
                age: props.notAuth ? getAgeFromBirthDate(state.formData.birthDate) : Number(storeUser.user.age || getIDCardAge(submitProfile.value.accountId) || 0),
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
                gdr_cd: submitProfile.value.gender,
                id_crd_no: submitProfile.value.accountId,
                rsdnt_nm: submitProfile.value.name,
                slf_tel_no: submitProfile.value.phone,
                c_user_id: submitProfile.value.accountId,
            })
            closeToast()
            hasPendingReview.value = true
            showSuccessToast({ message: '提交成功' })
        }

        onMounted(loadPendingStatus)

        return () => (
            <div
                class={['homeManageApplication__panel', bem('panel')]}
                style={props.notAuth ? { padding: '16px' } : undefined}
            >
                <div class={['homeManageApplication__notice', bem('notice')]}>
                    <GpmImage class={['homeManageApplication__noticeBadge', bem('noticeBadge')]} src={noticeImage.value} alt="提示" />
                    <p class={['homeManageApplication__noticeText', bem('noticeText')]}>{noticeText.value}</p>
                </div>

                <div class={['homeManageApplication__formCard', bem('formCard')]}>
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly={!props.notAuth}
                        inputAlign="right"
                        label="姓名"
                        modelValue={props.notAuth ? state.formData.name : archiveProfile.value.name}
                        placeholder="请输入姓名"
                        onUpdate:modelValue={v => state.formData.name = `${v || ''}`.trim()}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly={!props.notAuth}
                        inputAlign="right"
                        label="身份证号"
                        modelValue={displayAccountId.value}
                        placeholder="请输入身份证号"
                        onUpdate:modelValue={v => state.formData.accountId = `${v || ''}`.trim()}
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
                        readonly={!props.notAuth}
                        inputAlign="right"
                        label="性别"
                        modelValue={props.notAuth ? state.formData.gender : archiveProfile.value.gender}
                        placeholder="请输入性别"
                        onUpdate:modelValue={v => state.formData.gender = `${v || ''}`.trim()}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly={!props.notAuth}
                        inputAlign="right"
                        label="出生日期"
                        modelValue={props.notAuth ? state.formData.birthDate : archiveProfile.value.birthDate}
                        placeholder="请输入出生日期，如1990-01-01"
                        onUpdate:modelValue={v => state.formData.birthDate = `${v || ''}`.trim()}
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
