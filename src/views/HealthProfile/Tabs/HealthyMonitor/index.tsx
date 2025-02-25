import type { ExtractPublicPropTypes } from 'vue'
import { BodyBubble } from '@src/components/BodyBubble'
import { BubbleTips } from '@src/views/HealthProfile/components/BubbleTips'
import HealthyDetailItem from '@src/views/HealthProfile/components/HealthyDetailItem'
import { defineComponent } from 'vue'
import './styles.scss'

const componentProps = {
    typeIndex: {
        type: Number,
        required: true,
    },
    onNav: {
        type: Function,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        return () => (
            <section class="healthProfileHealthyMonitor">
                <BubbleTips typeIndex={props.typeIndex} text="是对你的门诊检查检验结果及日常健康数据监测的记录，其结果直接关联你的健康等级" />
                <div class="healthProfileHealthyMonitor-card">
                    <BodyBubble onNav={event => props.onNav?.(event)} />
                </div>
                <div class="healthProfileHealthyMonitor-detail">
                    { ['bld_prs', 'fbg'].map(item => (
                        <HealthyDetailItem key={item} type={item as any} />
                    )) }
                </div>
            </section>
        )
    },
    { name: 'HealthyMonitor', props: componentProps },
)
