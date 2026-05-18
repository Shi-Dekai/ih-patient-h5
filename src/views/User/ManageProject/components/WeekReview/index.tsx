import type { TaskInfoGistItem } from '@src/views/User/ManageProject/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmButton } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { TASK_TYPE } from '@src/utils/dict.ts'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { getTaskInfoGist } from '@src/views/User/ManageProject/server.ts'
import { defineComponent } from 'vue'
import { useRouter } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('ManageProjectWeekReview')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const ManageProjectWeekReview = defineComponent(
    (props: ComponentProps) => {
        const router = useRouter()

        const handleDetail = (item: TaskInfoGistItem) => {
            router.push({
                name: 'UserManageProjectWeekReviewDetail',
                query: {
                    data: JSON.stringify(item),
                },
            })
        }

        return () => (
            <div class={bem()}>
                <GpmDataList
                    request={getTaskInfoGist}
                    requestParams={{
                        task_type: TASK_TYPE.WEEK,
                        task_status: TASK_STATUS.COMPLETED,
                    }}
                    listItem={({ item }) => (
                        <GlobalCard title={item.task_desc || '-'} border>
                            <div class={bem('content')}>{item.gmt_modified ? `生成时间：${item.gmt_modified}` : '暂无周点评内容'}</div>
                            <div class={bem('footer')}>
                                <GpmButton type="primary" plain class={bem('button')} onClick={() => handleDetail(item)}>
                                    查看详情
                                </GpmButton>
                            </div>
                        </GlobalCard>
                    )}
                />
            </div>
        )
    },
    { name, props: componentProps },
)

export default ManageProjectWeekReview
