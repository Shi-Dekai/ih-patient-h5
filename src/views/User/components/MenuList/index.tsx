import type { ExtractPublicPropTypes } from 'vue'
import { GlobalCard } from '@src/components/GlobalCard'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { IconCustom, IconRightOutlined } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserMenuList')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserMenuList = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <GlobalCard class={bem()}>
                {
                    [
                        { title: '签约订单', icon: 'menu1', onClick: () => router.push({ name: 'DoctorSignOrder' }) },
                        { title: '家医签约', icon: 'menu2', onClick: () => router.push({ name: 'DoctorSignRecord' }) },
                        { title: '服务包订单', icon: 'menu6', onClick: () => router.push({ name: 'DoctorSignServicePack' }) },
                        { title: '绑定亲属', icon: 'menu5', onClick: () => router.push({ name: 'Family' }) },
                        // { title: '服务评价', icon: 'menu4', onClick: () => router.push({ name: 'Frame', query: { url: `/bmo-part-mobile/#/auth?${getPartsParams({ routerName: 'Evaluate' })}` } }) },
                        { title: '系统设置', icon: 'menu3', onClick: () => router.push({ name: 'UserSetting' }) },
                    ].map(item => (
                        <div class={bem('item')} key={item.icon} onClick={item.onClick}>
                            <IconCustom icon={`user/${item.icon}`} />
                            <label>{ item.title }</label>
                            <IconRightOutlined />
                        </div>
                    ))
                }
            </GlobalCard>
        )
    },
    { name, props: componentProps },
)
