import type { ExtractPublicPropTypes } from 'vue'
import { GlobalAvatar } from '@src/components/GlobalAvatar'
import { GlobalTabbar } from '@src/components/GlobalTabbar'
import { router } from '@src/router'
import { useStoreApp } from '@src/store/modules/app.ts'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { getTaskInfo } from '@src/views/Home/server.ts'
import { diseaseOptions, DiseaseSwitchPopup } from '@src/views/User/components/DiseaseSwitchPopup'
import { UserMenuCards } from '@src/views/User/components/MenuCards'
import { UserMenuList } from '@src/views/User/components/MenuList'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('user')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const storeApp = useStoreApp()
        const storeUser = useStoreUser()
        const popupVisible = ref(false)

        const handleDiseaseSwitch = async (item: typeof diseaseOptions[number]) => {
            if (item.code === storeApp.diseaseParams.disease_code && item.sceneCode === storeApp.diseaseParams.scene_code) {
                popupVisible.value = false
                return
            }

            popupVisible.value = false
            storeApp.setDiseaseParams({
                disease_code: item.code,
                scene_code: item.sceneCode,
            })

            showOverlayLoadingToast()

            try {
                const { data } = await getTaskInfo()
                storeUser.manageInfoGet(data)
            } catch {
                storeUser.manageInfoClear()
            } finally {
                closeToast()
                window.location.reload()
            }
        }

        return () => (
            <section class={bem()}>
                <div class={bem('header')}>
                    <div class={bem('header-info')}>
                        <div class="infoAvatar">
                            <GlobalAvatar size={56} />
                        </div>
                        <div class="infoData">
                            <div class={bem('nameRow')}>
                                <em>{storeUser.user.display_name}</em>
                                <button class={bem('switchTrigger')} type="button" onClick={() => (popupVisible.value = true)}>
                                    <IconCustom icon="family/switch" />
                                </button>
                            </div>
                            <p>
                                {storeUser.user.display_gender}
                                {' '}
                                {storeUser.user.age}
                                岁
                            </p>
                        </div>
                    </div>
                </div>
                <div class={bem('shortcut')}>
                    <div class={bem('shortcut-item')} onClick={() => router.push({ name: 'UserHealthArchive' })}>
                        <IconCustom icon="user/shortcut-1" />
                        <p>健康档案</p>
                    </div>
                    <div class={bem('shortcut-item')} onClick={() => router.push({ name: 'IndicatorDetail' })}>
                        <IconCustom icon="user/shortcut-2" />
                        <p>指标趋势</p>
                    </div>
                </div>
                <UserMenuCards />
                {/* <UserMenuList /> */}
                <GlobalTabbar />
                <DiseaseSwitchPopup
                    show={popupVisible.value}
                    options={diseaseOptions}
                    currentCode={storeApp.diseaseParams.disease_code}
                    currentSceneCode={storeApp.diseaseParams.scene_code}
                    onClose={() => (popupVisible.value = false)}
                    onSwitch={handleDiseaseSwitch}
                />
            </section>
        )
    },
    { name, props: componentProps },
)
