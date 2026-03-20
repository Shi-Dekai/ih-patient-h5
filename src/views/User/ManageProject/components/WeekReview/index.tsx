import type { ExtractPublicPropTypes } from 'vue'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmButton } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('ManageProjectWeekReview')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const ManageProjectWeekReview = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GlobalCard title="第5周（2025-02-12 至 2025-02-19）" border>
                    <div g-truncate>本周减重效果本周减重效果本周减重效果本周减重效果本周减重效果本周减重效果本周减重效果</div>
                    <div class={bem('card-footer')} g-flex g-justify-end>
                        <GpmButton type="primary" plain>查看详情</GpmButton>
                    </div>
                </GlobalCard>
            </div>
        )
    },
    { name, props: componentProps },
)
