import type { ExtractPublicPropTypes, PropType } from 'vue'
import type { ArchiveProfile } from '../../types'
import { GpmBottomButton, GpmTitle } from '@gupo-mobile/ui'
import manageTipsImage from '@src/assets/home/manage-tips.png'
import manageWaitAudioImage from '@src/assets/home/manage-wait-audio.png'
import { GpmField, GpmImage } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent } from 'vue'

const [name, bem] = createNamespace('HomeManageApplicationApply')

const componentProps = {
    archiveProfile: {
        type: Object as PropType<ArchiveProfile>,
        required: true,
    },
    hasPendingReview: {
        type: Boolean,
        required: true,
    },
    phone: {
        type: String,
        required: true,
    },
    note: {
        type: String,
        required: true,
    },
    maskedAccountId: {
        type: String,
        required: true,
    },
    onPhoneChange: {
        type: Function as PropType<(value: string) => void>,
        required: true,
    },
    onNoteChange: {
        type: Function as PropType<(value: string) => void>,
        required: true,
    },
    onSubmit: {
        type: Function as PropType<() => void>,
        required: true,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const ManageApplicationApplyTab = defineComponent(
    (props: ComponentProps) => {
        const noticeText = computed(() => (
            props.hasPendingReview
                ? '您已提交申请，医生正在审核中，请耐心等待'
                : '请完善并核对个人信息，便于医生联系您哦～'
        ))
        const noticeImage = computed(() => (props.hasPendingReview ? manageWaitAudioImage : manageTipsImage))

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
                        modelValue={props.archiveProfile.name}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly
                        inputAlign="right"
                        label="身份证号"
                        modelValue={props.maskedAccountId}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        type="tel"
                        maxlength="11"
                        inputAlign="right"
                        label="手机号码"
                        modelValue={props.phone}
                        placeholder="请输入手机号码"
                        onUpdate:modelValue={v => props.onPhoneChange(`${v || ''}`.trim())}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly
                        inputAlign="right"
                        label="性别"
                        modelValue={props.archiveProfile.gender}
                    />
                    <GpmField
                        class={['homeManageApplication__field', bem('field')]}
                        required
                        readonly
                        inputAlign="right"
                        label="出生日期"
                        modelValue={props.archiveProfile.birthDate}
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
                        value={props.note}
                        maxlength={200}
                        placeholder="请输入备注"
                        onInput={event => props.onNoteChange((event.target as HTMLTextAreaElement).value)}
                    />
                </div>

                {!props.hasPendingReview && (
                    <div class={['homeManageApplication__footer', bem('footer')]}>
                        <GpmBottomButton buttons={[{ text: '提交', onClick: props.onSubmit }]} />
                    </div>
                )}
            </div>
        )
    },
    { name, props: componentProps },
)

export default ManageApplicationApplyTab
