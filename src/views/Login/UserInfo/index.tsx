import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton, GpmButtonCaptcha } from '@gupo-mobile/ui'
import { GpmField } from '@src/components/UI'
import { router } from '@src/router'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { defineComponent, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('loginUserInfo')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const LoginUserInfo = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        const route = useRoute()
        const formData = ref({
            openid: '',
            phone: '',
            account_id: '',
            name: '',
            sms_code: '',
        })

        const submit = async () => {
            showLoadingToast()
            await storeUser.tokenGet('wechatOpenid', { ...formData.value, ...route.query })
            closeToast()
            await router.replace(route.query.redirect as string || '/')
        }

        return () => (
            <section class={bem()}>
                <p class={bem('title')}>请输入您的有效信息</p>
                <div class={bem('main')}>
                    <GpmField label-width="5em" v-model={formData.value.name} label="姓名" placeholder="请输入姓名" />
                    <GpmField label-width="5em" v-model={formData.value.account_id} label="身份证号" placeholder="请输入身份证号" />
                    <GpmField label-width="5em" v-model={formData.value.phone} label="手机号码" placeholder="请输入手机号码" />
                    <GpmField label-width="5em" v-model={formData.value.sms_code} label="验证码" placeholder="请输入验证码">
                        {{
                            button: () => <GpmButtonCaptcha request={async () => {}} phone={formData.value.phone} />,
                        }}
                    </GpmField>
                </div>
                <GpmBottomButton buttons={[{ text: '立即注册', onClick: submit }]} />
            </section>
        )
    },
    { name, props: componentProps },
)

export default LoginUserInfo
