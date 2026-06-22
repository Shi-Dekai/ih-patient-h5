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
                        title: '管理档案',
                        key: 'file',
                        list: [
                            { icon: '1', title: '个性化评估', to: { name: 'UserPersonalizedAssessment' } },
                            { icon: '2', title: '管理方案', to: { name: 'UserManageProject' } },
                            // { icon: '3', title: '饮食处方', to: { name: 'DoctorSignServicePack' } },
                        ],
                    },
                    {
                        title: '院内诊疗',
                        key: 'hospital',
                        list: [
                            { icon: '1', title: '检查检验', to: { name: 'Inspection' } },
                            { icon: '2', title: '药物处方', to: { name: 'DrugPrescription' } },
                            { icon: '3', title: '诊疗记录', to: { name: 'MedicalRecords' } },
                        ],
                    },
                    {
                        title: '服务记录',
                        key: 'server',
                        list: [
                            { icon: '1', title: '疾病风险评估', to: { name: 'DiseaseRiskAssessment', query: { cancerCenter: 1 } } },
                            { icon: '2', title: '转诊记录', to: { name: 'TransferRecord' } },
                        ],
                    },
                    // {
                    //     title: '系统设置',
                    //     key: 'setting',
                    //     list: [
                    //         { icon: 'system', title: '设置', to: { name: 'UserSetting' } },
                    //     // { icon: 'feedback', title: '留言反馈', to: { name: 'Feedback' } },
                    //     ],
                    // },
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
