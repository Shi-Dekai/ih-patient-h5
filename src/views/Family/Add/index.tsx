import type { ExtractPublicPropTypes } from 'vue'
import ImageBirth from '@src/assets/family/example_birth.png'
import ImageResident from '@src/assets/family/example_resident.png'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmButton, GpmField, GpmRadio, GpmRadioGroup, GpmUploader } from '@src/components/UI'
import { getIDCardAge, showImagePreview } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { showConfirmDialog, showDialog } from '@src/utils/dialog.ts'
import { ErrorToast } from '@src/utils/error.ts'
import { showLoadingToast } from '@src/utils/toast.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, reactive } from 'vue'
import { useRouter } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('FamilyAdd')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const FamilyAdd = defineComponent(
    (props: ComponentProps) => {
        const router = useRouter()

        const state = reactive({
            relationPopupVisible: false,
            defaultInfo: {},
            formData: {
                account_id: '',
                relation_name: '',
                relation_account_id: '',
                relation_type: '',
                relation_phone: '',
                code: '',
            },
            fileList: [],
        })

        const computedExample = computed(() => {
            const age = getIDCardAge(state.formData.relation_account_id)
            if (isSpecialAge()) {
                return {
                    title: `请上传${age < 18 ? '出生医学证明' : '户口本增减页'}图片`,
                    image: age < 18 ? ImageBirth : ImageResident,
                }
            }
            return {}
        })

        const isSpecialAge = () => {
            const age = getIDCardAge(state.formData.relation_account_id)
            return (state.formData.relation_account_id.length === 15 || state.formData.relation_account_id.length === 18) && (age < 18 || age > 65)
        }

        const handleAddFamily = async () => {
            validate()
            if (!isSpecialAge()) {
                await showConfirmDialog({
                    title: '绑定家人授权',
                    message: '为了您和家人的数据安全，绑定亲属需获得对方授权。发送授权申请后，家人可在渝快办-家医有约中查看申请，同意后可完成绑定。',
                    cancelButtonText: '取消',
                    confirmButtonText: '发送申请',
                })
            }
            showLoadingToast()
            await showDialog({ title: '提示', message: '请稍候重试' })
            await router.push({ name: 'Family' })
        }

        const validate = () => {
            // eslint-disable-next-line regexp/no-unused-capturing-group
            const regAccountID = /^\d{6}((((((19|20)\d{2})(0[13-9]|1[012])(0[1-9]|[12]\d|30))|(((19|20)\d{2})(0[13578]|1[02])31)|((19|20)\d{2})02(0[1-9]|1\d|2[0-8])|((((19|20)([13579][26]|[2468][048]|0[48]))|(2000))0229))\d{3})|((((\d{2})(0[13-9]|1[012])(0[1-9]|[12]\d|30))|((\d{2})(0[13578]|1[02])31)|((\d{2})02(0[1-9]|1\d|2[0-8]))|(([13579][26]|[2468][048]|0[048])0229))\d{2}))([\dX])$/i
            const regPhone = /^(?:(?:\+|00)86)?1[3-9]\d{9}$/
            if (state.formData.relation_name === '') {
                throw new ErrorToast('请填写正确的姓名')
            }
            if (!regAccountID.test(state.formData.relation_account_id)) {
                throw new ErrorToast('请填写正确的家人证件号码')
            }
            if (!regPhone.test(state.formData.relation_phone)) {
                throw new ErrorToast('请填写正确的手机号码')
            }
            if (state.formData.relation_type === '') {
                throw new ErrorToast('请选择家庭关系')
            }
            if (computedExample.value.title && state.fileList.length === 0) {
                throw new ErrorToast(computedExample.value.title)
            }
        }

        return () => (
            <div class={bem()}>
                <p class={bem('title')}>
                    您正在绑定成为他的家人
                </p>
                <p class={bem('des')}>绑定家人，可接收您的监测预警等消息通知</p>
                <GlobalCard class={bem('card')} border title="我的信息">
                    <GpmField
                        required
                        value={state.formData.relation_name}
                        onUpdate:modelValue={v => state.formData.relation_name = v}
                        label="姓名"
                        placeholder="请输入姓名"
                    />
                    <GpmField
                        required
                        value={state.formData.relation_account_id}
                        onUpdate:modelValue={v => state.formData.relation_account_id = v}
                        label="证件号码"
                        maxlength="18"
                        placeholder="请输入证件号码"
                    />
                    <GpmField
                        required
                        value={state.formData.relation_phone}
                        onUpdate:modelValue={v => state.formData.relation_phone = v}
                        label="手机号码"
                        type="tel"
                        maxlength="11"
                        placeholder="请输入手机号码接收健康提醒"
                    />
                    <GpmField
                        required
                        label="家庭关系"
                        placeholder="请选择家庭关系"
                        onClick={() => state.relationPopupVisible = !state.relationPopupVisible}
                    >
                        {{
                            input: () => (
                                <GpmRadioGroup
                                    modelValue={state.formData.relation_type}
                                    onUpdate:modelValue={v => state.formData.relation_type = v}
                                    class="relationRadio"
                                    direction="horizontal"
                                >
                                    <GpmRadio name={0}>配偶</GpmRadio>
                                    <GpmRadio name={1}>子女</GpmRadio>
                                    <GpmRadio name={2}>父母</GpmRadio>
                                    <GpmRadio name={3}>祖父母</GpmRadio>
                                    <GpmRadio name={4}>其他</GpmRadio>
                                </GpmRadioGroup>
                            ),
                        }}
                    </GpmField>

                    {computedExample.value.title && (
                        <GpmField required label={computedExample.value.title}>
                            {{
                                input: () => (
                                    <>
                                        <GpmUploader
                                            modelValue={state.fileList}
                                            onUpdate:modelValue={v => state.fileList = v}
                                            multiple
                                            maxCount="2"
                                        />
                                        <div class="uploaderDefault">
                                            <img src={computedExample.value.image} alt="" onClick={() => showImagePreview([computedExample.value.image!])} />
                                            <p>
                                                示例图
                                                <IconCustom icon="question_outlined" />
                                            </p>
                                        </div>
                                    </>
                                ),
                            }}
                        </GpmField>
                    )}
                </GlobalCard>

                <div class={bem('footer')}>
                    <GpmButton type="primary" block round onClick={handleAddFamily}>确定</GpmButton>
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default FamilyAdd
