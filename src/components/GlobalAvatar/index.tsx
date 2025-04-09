import type { ExtractPublicPropTypes } from 'vue'
import defaultFemale from '@src/assets/user/default-female.png'
import defaultMan from '@src/assets/user/default-man.png'
import { GpmImage } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('globalAvatar')
const componentProps = {
    size: Number,
    avatar: String,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const GlobalAvatar = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        return () => (
            <div class={bem()}>
                <GpmImage width={props.size || 46} height={props.size || 46} src={props.avatar || storeUser.user.face_image || 'default'}>
                    {
                        {
                            error: () => <img src={storeUser.user.gender ? defaultFemale : defaultMan} alt="" />,
                        }
                    }
                </GpmImage>
            </div>
        )
    },
    { name, props: componentProps },
)
