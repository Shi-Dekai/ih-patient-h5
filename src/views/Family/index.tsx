import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton } from '@gupo-mobile/ui'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { FamilyList } from '@src/views/Family/components/FamilyList'
import { defineComponent } from 'vue'

const [name, bem] = createNamespace('Family')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const Family = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <FamilyList request={async () => ({ data: [] })} />
                <GpmBottomButton buttons={[
                    { text: '添加家人', onClick: () => router.push({ name: 'FamilyAdd' }) },
                ]}
                />
            </div>
        )
    },
    { name, props: componentProps },
)

export default Family
