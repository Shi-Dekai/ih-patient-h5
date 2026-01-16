import type { ExtractPublicPropTypes } from 'vue'
import { GlobalCard } from '@src/components/GlobalCard'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('homeHeader')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HomeHeader = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GlobalCard title="管理周期：90天" border>
                    <p class={bem('field')}>
                        <label>纳管时间：</label>
                        2024-09-01至2024-12-01
                    </p>
                    <p class={bem('field')}>
                        <label>纳管人：</label>
                        王医生
                    </p>
                    <ul class={bem('menu')}>
                        <li>初始报告</li>
                        <li>PDF管理报告</li>
                        <li>总结报告</li>
                    </ul>
                </GlobalCard>
            </div>
        )
    },
    { name, props: componentProps },
)
