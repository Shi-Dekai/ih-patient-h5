import type { ExtractPublicPropTypes } from 'vue'
import { GlobalAvatar } from '@src/components/GlobalAvatar'
import { GlobalTabbar } from '@src/components/GlobalTabbar'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create'
import { UserMenuCards } from '@src/views/User/components/MenuCards'
import { UserMenuList } from '@src/views/User/components/MenuList'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('user')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        return () => (
            <section class={bem()}>
                <div class={bem('header')}>
                    <div class={bem('header-info')}>
                        <div class="infoAvatar">
                            <GlobalAvatar />
                        </div>
                        <div class="infoData">
                            <em>{storeUser.user.display_name}</em>
                            <p>
                                {storeUser.user.display_gender}
                                {' '}
                                {storeUser.user.age}
                                岁
                            </p>
                        </div>
                    </div>
                </div>
                {/* <UserMenuCards /> */}
                <UserMenuList />
                <GlobalTabbar />
            </section>
        )
    },
    { name, props: componentProps },
)
