import type { ExtractPublicPropTypes } from 'vue'
import { GlobalCard } from '@src/components/GlobalCard'
import { GlobalDoctorItem } from '@src/components/GlobalDoctorItem'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'

const [name, bem] = createNamespace('homeDoctorBar')

const componentProps = {
    doctor: Object,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HomeDoctorBar = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GlobalCard title="家庭医生" size="subtitle">
                    <GlobalDoctorItem {...props.doctor} name="才*平" title="家庭医生" button={{ text: '查看详情' }} des={['什么地方，那个地方', `签约有效期：2021至2023`]} />
                </GlobalCard>
            </div>
        )
    },
    { name, props: componentProps },
)
