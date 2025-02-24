import type { ExtractPublicPropTypes } from 'vue'
// import { useStoreFamilyDoctor } from '@src/store/modules/familyDoctor.tsx'
import { useStoreUser } from '@src/store/modules/user.ts'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        // const storeFamilyDoctor = useStoreFamilyDoctor()
        const storeUser = useStoreUser()
        // const familyDoctor = ref({})

        // const getFamilyDoctor = async () => {
        //     familyDoctor.value = await storeFamilyDoctor.familyDoctorGet()
        // }
        //
        // onMounted(() => {
        //     getFamilyDoctor()
        // })

        return () => (
            <header class="healthProfileWrapper-header">
                <div class="healthProfileWrapper-header-card">
                    <div class="card-header">
                        <span class="card-header-name">{ storeUser.user.display_name }</span>
                        <span>{ storeUser.user.display_gender }</span>
                        <span>
                            { storeUser.user.age }
                            岁
                        </span>
                        <div class="card-header-tag">定期体检</div>
                    </div>
                    <div class="card-info">
                        <span class="card-info-label">家庭住址：</span>
                        <span>{ storeUser.user.address || '-' }</span>
                    </div>
                    {/* { familyDoctor.value.doctor_name && familyDoctor.value.has_doctor && ( */}
                    {/*    <div class="card-info"> */}
                    {/*        <span class="card-info-label">签约家庭医生:</span> */}
                    {/*        <span>{ familyDoctor.value.doctor_name }</span> */}
                    {/*    </div> */}
                    {/* ) } */}
                </div>
            </header>
        )
    },
    { name: 'UserHeader', props: componentProps },
)
