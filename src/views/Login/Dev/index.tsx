import { GpmButton, GpmCellGroup, GpmField } from '@src/components/UI'
import { router } from '@src/router'
import { useStoreUser } from '@src/store/modules/user'
import { defineComponent, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

export default defineComponent(
    () => {
        const formData = reactive({
            phone: '',
            password: '',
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
            <div class="loginDev">
                <GpmCellGroup>
                    <GpmField v-model={formData.phone} placeholder="请输入手机号码" required clearable label="用户名" />
                    <GpmField v-model={formData.password} type="password" placeholder="请输入密码" required clearable label="密码" onKeypress={e => e.key === 'Enter' && login()} />
                </GpmCellGroup>
                <GpmButton
                    loading={loading.value}
                    loading-text="登陆中..."
                    disabled={loading.value}
                    type="primary"
                    round
                    size="large"
                    onClick={login}
                    style="width: 80%; margin: 10px auto; display: block"
                >
                    登录
                </GpmButton
                >
            </div>
        )
    },
    { name: 'LoginDev' },
)
