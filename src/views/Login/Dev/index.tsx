import type { ExtractPublicPropTypes } from 'vue'
import { GpmFieldPassword } from '@gupo-mobile/ui'
import { GpmButton, GpmField } from '@src/components/UI'
import { router } from '@src/router'
import { useStoreUser } from '@src/store/modules/user'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('LoginDev')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const formData = reactive({
            phone: '',
            password: '',
            // phone: '18982322008',
            // password: 'zGu160623jPo',
        })
        const loading = ref(false)
        const storeUser = useStoreUser()
        const route = useRoute()

        const login = async () => {
            loading.value = true
            await storeUser.tokenGet('password', formData).finally(() => (loading.value = false))
            await router.replace(route.query.redirect as string || '/')
        }

        return () => (
            <div class={bem()}>
                <div class={bem('wrapper')}>
                    <h1 class={bem('headline')}>家医有约</h1>
                    <p class={bem('title')}>您身边的健康管家</p>
                    <div class={bem('content')}>
                        <div class="login-fields">
                            <GpmField type="digit" v-model={formData.phone} maxlength={11} placeholder="手机号" />
                            <GpmFieldPassword v-model={formData.password} onKeypress={e => e.key === 'Enter' && login()} />
                        </div>
                        <div class="login-options">
                            <GpmButton
                                loading={loading.value}
                                disabled={Object.values(formData).filter(Boolean).length < 2}
                                onClick={login}
                                text="立即登录"
                                block
                                type="primary"
                            />
                            <div class="login-options-bonus">
                                <span onClick={() => router.replace({ name: 'LoginIdentify', query: route.query })}>身份登录</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )
    },
    { name },
)
