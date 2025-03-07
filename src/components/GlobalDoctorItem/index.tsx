import type { Button } from 'vant'
import type { ExtractPublicPropTypes, PropType } from 'vue'
import doctorAvatar from '@src/assets/svg/avatar-doctor.svg'
import { GlobalAvatar } from '@src/components/GlobalAvatar'
import { GpmButton, GpmTag } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('GlobalDoctorItem')

const componentProps = {
    avatar: String,
    name: String,
    title: String,
    button: Object as PropType<InstanceType<typeof Button>['$props']>,
    des: Array as PropType<string[]>,
    tags: Array as PropType<string[]>,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const GlobalDoctorItem = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GlobalAvatar class={bem('avatar')} avatar={props.avatar || doctorAvatar} />
                <div class={bem('info')}>
                    <em>
                        <span>
                            { props.name }
                            {' '}
                            <GpmTag color="#F5F5F5" text-color="#1C1C1C" size="medium">{ props.title }</GpmTag>
                        </span>
                        {
                            props.button && <GpmButton size="small" type="primary" {...props.button} />
                        }
                    </em>
                    {props.des?.filter(Boolean).map(v => <p key={v}>{v}</p>)}
                    {
                        props.tags && (
                            <div class={bem('info-benefits')}>
                                {props.tags?.map(v => (
                                    <p key={v}>
                                        <label>✓</label>
                                        { v }
                                    </p>
                                ))}
                            </div>
                        )
                    }
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)
