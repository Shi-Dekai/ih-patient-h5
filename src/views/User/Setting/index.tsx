import type { ExtractPublicPropTypes } from 'vue'
import { router } from '@src/router'
import { useStoreApp } from '@src/store/modules/app.ts'
import { createNamespace } from '@src/utils/create.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserSetting')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserSetting = defineComponent(
    (props: ComponentProps) => {
        const storeApp = useStoreApp()

        return () => (
            <div class={bem()}>
                <div class={bem('main')}>
                    <div class={bem('main-list')}>
                        <div
                            class="listItem"
                            onClick={() => {
                                storeApp.elderModeSet(!storeApp.elderMode)
                                router.push({ name: 'Home' })
                            }}
                        >
                            <label>{storeApp.elderMode ? '开启常规版' : '开启长辈版'}</label>
                            <IconCustom icon="right" />
                        </div>
                        <div class="listItem" onClick={() => router.push({ name: 'UserPrivacyAgreement' })}>
                            <label>用户隐私协议</label>
                            <IconCustom icon="right" />
                        </div>
                    </div>
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserSetting
