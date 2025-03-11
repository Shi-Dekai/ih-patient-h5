import type { ExtractPublicPropTypes, PropType } from 'vue'
import { GpmButton, GpmEmpty } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'

const [name, bem] = createNamespace('HealthMonitorEmpty')

const componentProps = {
    onClick: Function as PropType<() => void>,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HealthMonitorEmpty = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GpmEmpty description="暂无测量数据" customImg="warn">
                    <GpmButton type="primary" round text="去测量" onClick={props.onClick} />
                </GpmEmpty>
            </div>
        )
    },
    { name, props: componentProps },
)
