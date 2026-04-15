import type { TaskInfo } from '@src/views/Home/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GlobalCard } from '@src/components/GlobalCard'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { formatTime } from '@src/utils/time.ts'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { getTaskInfo } from '@src/views/Home/server.ts'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('homeHeader')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HomeHeader = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        const taskInfo = ref<Partial<TaskInfo>>({})
        const taskInfoGet = async () => {
            showOverlayLoadingToast()
            const { data } = await getTaskInfo()
            closeToast()
            taskInfo.value = data
            storeUser.manageInfoGet(data)
        }

        onMounted(() => {
            taskInfoGet()
        })

        return () => (
            <div class={bem()}>
                <GlobalCard title={`管理周期：${taskInfo.value.base_date ? `${formatTime({ time: taskInfo.value.finish_time, format: false }).diff(taskInfo.value.base_date, 'day') + 1}天` : '-'}`} border>
                    <p class={bem('field')}>
                        <label>纳管时间：</label>
                        {
                            taskInfo.value.base_date
                                ? (
                                        <span>
                                            { formatTime({ time: taskInfo.value.base_date }) }
                                            {' '}
                                            至
                                            {' '}
                                            { formatTime({ time: taskInfo.value.finish_time }) }
                                        </span>
                                    ) : '-'
                        }
                    </p>
                    <p class={bem('field')}>
                        <label>纳管人：</label>
                        { taskInfo.value.manager_name || '-' }
                    </p>
                    {/* <ul class={bem('menu')}> */}
                    {/*    <li>初始报告</li> */}
                    {/*    <li>PDF管理报告</li> */}
                    {/*    <li>总结报告</li> */}
                    {/* </ul> */}
                </GlobalCard>
            </div>
        )
    },
    { name, props: componentProps },
)
