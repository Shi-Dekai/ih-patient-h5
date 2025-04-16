import type { ExtractPublicPropTypes } from 'vue'
import { GlobalCard } from '@src/components/GlobalCard'
import { router } from '@src/router'
import { getImageUrl } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('HealthServices')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HealthServices = defineComponent(
    (props: ComponentProps) => {
        const menus = [
            { label: '重点人群申报', icon: 'menu1', onClick: () => router.push({ name: 'DeclareDeclaration' }) },
            { label: '风险评估', icon: 'menu2', onClick: () => router.push({ name: 'Questionnaire' }) },
            { label: '健康报告', icon: 'menu3', onClick: () => router.push({ name: 'HealthReport' }) },
            { label: '健康自测', icon: 'menu4', onClick: () => router.push({ name: 'HealthMonitor' }) },
            { label: '三张处方', icon: 'menu6', onClick: () => router.push({ name: 'HealthRemindPrescribe' }) },
        ]
        return () => (
            <div class={bem()}>
                <GlobalCard text="健康服务" size="subtitle">
                    <div class={bem('list')}>
                        {
                            menus.map(item => (
                                <div key={item.label} class={bem('item')} onClick={item.onClick}>
                                    <img src={getImageUrl(`home/${item.icon}.png`)} alt={item.label} />
                                    <p>{item.label}</p>
                                </div>
                            ))
                        }
                    </div>
                </GlobalCard>
            </div>
        )
    },
    { name, props: componentProps },
)
