import imageLoading from '@src/assets/home/loading.gif'
import { GpmButton } from '@src/components/UI'
import { router } from '@src/router'
import { useStoreUser } from '@src/store/modules/user'
import { showFailToast } from '@src/utils/toast'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

export default defineComponent(
    () => {
        const error = ref(false)
        const errorText = ref('')
        const route = useRoute()
        const storeUser = useStoreUser()
        const goBack = () => {
            window.history.go(-1)
        }
        const login = async () => {
            const { from, name, idcard, phone, redirect, sp: dtDreamRedirect, errorMsg } = route.query
            if (errorMsg) {
                error.value = true
                showFailToast({ message: errorMsg || '未授权' })
                return
            }
            if (from === 'nali') {
                await storeUser.tokenGet('nali', { name, id_card_no: idcard, phone, from }).catch((err) => {
                    error.value = true
                    errorText.value = err?.message
                    console.error('detail:', err)
                    throw new Error('登录错误-nali浙里办')
                })
            }
            const redirectURL = redirect || dtDreamRedirect
            router.replace((!redirectURL?.includes('login') && redirectURL) || '/')
        }
        onMounted(() => {
            login()
        })
        return () => (
            <div class="loginThird">
                {
                    error.value ? (
                        <div class="errorContent">
                            <IconCustom icon="error" />
                            <p>
                                { errorText.value || '未授权' }
                                {' '}
                            </p>
                            <GpmButton type="primary" onClick={goBack} block>返回</GpmButton>
                        </div>
                    ) : (
                        <div v-else>
                            <img style="position: absolute; transform: translate(-50%, -50%); top: 50%; left: 50%" alt="" src={imageLoading} />
                        </div>
                    )
                }

            </div>
        )
    },
    {
        name: 'LoginThird',
    },
)
