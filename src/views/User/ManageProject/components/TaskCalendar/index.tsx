import type { ExtractPublicPropTypes } from 'vue'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { TasksList } from '@src/views/Home/components/Tasks/TasksList.tsx'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('ManageProjectTaskCalendar')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const ManageProjectTaskCalendar = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()

        return () => (
            <div class={bem()}>
                <TasksList isPlanTime showFilter timeStart={storeUser.manageInfo.base_date} timeEnd={storeUser.manageInfo.finish_time} />
            </div>
        )
    },
    { name, props: componentProps },
)

export default ManageProjectTaskCalendar
