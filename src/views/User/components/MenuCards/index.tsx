import type { ExtractPublicPropTypes } from 'vue'
import { GlobalCard } from '@src/components/GlobalCard'
import { router } from '@src/router'
import { getPartsParams } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserMenuCards')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserMenuCards = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                {[
                    {
                        title: '服务记录',
                        key: 'doctorSign',
                        list: [
                            { icon: 'sign', title: '签约订单', to: { name: 'DoctorSignOrder' } },
                            { icon: 'servicePack', title: '服务包', to: { name: 'DoctorSignServicePack' } },
                        ],
                    },
                    {
                        title: '常用服务',
                        key: 'servers',
                        list: [
                            { icon: 'sign', title: '家医签约', to: { name: 'DoctorSignRecord' } },
                            { icon: 'family', title: '绑定亲属', to: { name: 'Family' } },
                            { icon: 'valuation', title: '服务评价', to: { name: 'Frame', query: { url: `/bmo-part-mobile/#/auth?${getPartsParams({ routerName: 'Evaluate' })}` } } },
                        ],
                    },
                    // {
                    //     title: '健康工具',
                    //     key: 'tools',
                    //     list: [
                    //         { icon: 'access', title: '风险评估', to: { name: 'Questionnaire', query: { cancerCenter: 1 } } },
                    //         { icon: 'further', title: '复诊提醒', to: { name: 'HealthRemind', query: { notice_type: 100 } } },
                    //         { icon: 'dispensing', title: '配药提醒', to: { name: 'HealthRemind', query: { notice_type: 127 } } },
                    //         { icon: 'check', title: '检查提醒', to: { name: 'HealthRemind', query: { notice_type: 101 } } },
                    //     ],
                    // },
                    {
                        title: '系统设置',
                        key: 'setting',
                        list: [
                            { icon: 'system', title: '设置', to: { name: 'UserSetting' } },
                        // { icon: 'feedback', title: '留言反馈', to: { name: 'Feedback' } },
                        ],
                    },
                ].map(card => (
                    <GlobalCard key={card.key} title={card.title}>
                        <div class={bem('content')}>
                            {card.list.map(item => (
                                <div class={bem('content-item')} key={item.title} onClick={() => typeof item.to === 'function' ? item.to() : router.push(item.to)}>
                                    <IconCustom icon={`user/userSetting-${card.key}-${item.icon}`} />
                                    <p>{item.title}</p>
                                </div>
                            ))}
                        </div>
                    </GlobalCard>
                ))}
            </div>
        )
    },
    { name, props: componentProps },
)
