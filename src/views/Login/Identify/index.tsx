import imageRelationBg from '@src/assets/home/relation_bg.png'
import { GpmButton, GpmCheckbox, GpmField, GpmForm } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { showFailToast } from '@src/utils/toast'
import { md5 } from 'gupo-gm-crypto'
import { computed, defineComponent, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import './styles.scss'

export default defineComponent(
    () => {
        const router = useRouter()
        const route = useRoute()
        const storeUser = useStoreUser()

        const form = ref({
            name: '',
            code: '110101195607060625',
        })
        const checked = ref(false)
        const loading = ref(false)

        const cdk = computed(() => {
            return route.query.cdk as string
        })

        const onSubmit = async () => {
            if (!checked.value) return showFailToast({ message: '请同意授权信息', forbidClick: false })
            loading.value = true
            try {
                await storeUser.tokenGet('cdkCode', {
                    ...route.query,
                    cdk: cdk.value || md5(form.value.code),
                    code: form.value.code.slice(-4),
                })
                await router.replace(route.query.redirect as string || '/')
            } finally {
                loading.value = false
            }
        }

        return () => (
            <div class="loginIdentify">
                <div class="header">
                    涉及您的健康隐私，
                    <br />
                    请使用手机扫码或通过身份证验证登录~
                </div>
                <div class="content">
                    <GpmForm onSubmit={onSubmit} show-error-message={false}>
                        <GpmField
                            v-model={form.value.code}
                            label={`身份证号${cdk.value ? '后四位' : ''}`}
                            maxlength={cdk.value ? 4 : 18}
                            placeholder={`请输入身份证号${cdk.value ? '后四位' : ''}`}
                            rules={[{ required: true }]}
                        />
                        <div class="content-operate">
                            <GpmButton type="primary" native-type="submit" loading={loading.value}>确定</GpmButton>
                            <GpmCheckbox v-model={checked.value} icon-size="12">授权查询您的健康档案相关信息</GpmCheckbox>
                        </div>
                    </GpmForm>
                </div>
                {!!cdk.value && (
                    <div class="relation">
                        <p>健康亲情关联人</p>
                        <div class="relation-art" onClick={() => router.push({ name: 'OutLinkFamilyAddManual', query: route.query })}>
                            <div class="text">
                                <b>绑定</b>
                                <p>健康亲情关联人</p>
                            </div>
                            <img width="100%" src={imageRelationBg} alt="" />
                        </div>
                    </div>
                )}
            </div>
        )
    },
    { name: 'LoginIdentify' },
)
