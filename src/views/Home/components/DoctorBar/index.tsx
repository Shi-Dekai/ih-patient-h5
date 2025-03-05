import type { ExtractPublicPropTypes } from 'vue'
import { GpmTitle } from '@gupo-mobile/ui'
import doctorAvatarNone from '@src/assets/svg/avatar-doctor-none.svg'
import doctorAvatar from '@src/assets/svg/avatar-doctor.svg'
import { GlobalAvatar } from '@src/components/GlobalAvatar'
import { GpmButton } from '@src/components/UI'
import { router } from '@src/router'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { getDoctorSignDoctorListRecommend } from '@src/views/Doctor/Sign/server.ts'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('homeDoctorBar')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HomeDoctorBar = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()

        const doctorRecommend = ref({})
        const doctorRecommendGet = async () => {
            const { data } = await getDoctorSignDoctorListRecommend({ area_code: storeUser.user.curr_addr_vlg_cd })
            doctorRecommend.value = data
        }
        onMounted(() => {
            if (storeUser.user.is_hlth_rcd && !storeUser.user.is_sgn_ctrct) {
                doctorRecommendGet()
            }
        })
        return () => (
            <div class={bem()}>
                <div class={bem('title')}>
                    <GpmTitle text="家庭医生" size="subtitle" />
                </div>
                {
                    storeUser.user.is_hlth_rcd === 0 ? (
                        <div class={bem('content')}>
                            <GlobalAvatar class="content-avatar" avatar={doctorAvatarNone} />
                            <div class={bem('content-info')}>
                                <em>
                                    暂未建档
                                    <GpmButton size="small" text="查看卫生院" onClick={() => router.push({ name: 'DoctorOrganization' })} type="primary" />
                                </em>
                                <p>请您先前往附近的村（社区）卫生室建档</p>
                            </div>
                        </div>
                    ) : (
                        <div class={bem('content')}>
                            <GlobalAvatar class="content-avatar" avatar={doctorAvatar} />
                            <div class={bem('content-info')}>
                                <em>
                                    {doctorRecommend.value.name || storeUser.user.sgn_ctrct_dct_nm}
                                    <span class="tag">家庭团队</span>
                                    {
                                        storeUser.user.is_sgn_ctrct
                                            ? <GpmButton size="small" disabled text="已完成本年度签约" type="primary" />
                                            : <GpmButton size="small" text="去签约" onClick={() => router.push({ name: 'DoctorSign' })} type="primary" />
                                    }
                                </em>
                                <p>{ doctorRecommend.value.parent_info?.parent_name || storeUser.user.mdc_org_nm }</p>
                            </div>
                        </div>
                    )
                }

            </div>
        )
    },
    { name, props: componentProps },
)
