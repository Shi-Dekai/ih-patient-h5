import type { ManageProject } from '@src/views/User/ManageProject/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton } from '@gupo-mobile/ui'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { getTaskInfo } from '@src/views/Home/server.ts'
import { ManageProjectManageObjective } from '@src/views/User/ManageProject/components/ManageObjective'
import { ManageProjectTaskCalendar } from '@src/views/User/ManageProject/components/TaskCalendar'
import { ManageProjectWeekReview } from '@src/views/User/ManageProject/components/WeekReview'
import { getManageProject } from '@src/views/User/ManageProject/server.ts'
import { MANAGE_PATH } from '@src/views/User/PersonalizedAssessment/dict.ts'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserManageProject')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserManageProject = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()

        const project = ref<Partial<ManageProject>>({})
        const projectGet = async () => {
            const { data: manageInfo } = await getTaskInfo()
            storeUser.manageInfoSet(manageInfo)

            if (!manageInfo?.project_id && !manageInfo?.user_project_id) {
                project.value = {}
                return
            }

            const { data } = await getManageProject(manageInfo)
            project.value = data
        }

        onMounted(() => {
            projectGet()
        })

        return () => (
            <div class={bem()}>
                <GpmTabs>
                    {
                        storeUser.manageInfo.manage_path !== MANAGE_PATH.SIMPLE
                        && (
                            <GpmTab title="管理目标">
                                <ManageProjectManageObjective project={project.value} />
                            </GpmTab>
                        )
                    }
                    <GpmTab title="任务日历">
                        <ManageProjectTaskCalendar />
                    </GpmTab>
                    <GpmTab title="周点评">
                        <ManageProjectWeekReview />
                    </GpmTab>
                </GpmTabs>
                {/* <GpmBottomButton buttons={[ */}
                {/*    { text: '历史管理方案' }, */}
                {/*    { text: '查看PDF管理报告' }, */}
                {/* ]} */}
                {/* /> */}
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserManageProject
