import type { ExtractPublicPropTypes } from 'vue'
import { router } from '@src/router'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { confirmMissionDetail, getMissionDetail } from '@src/views/Home/Detail/Mission/server.ts'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const detail = ref({})
        const detailGet = async () => {
            showOverlayLoadingToast()
            const { data } = await getMissionDetail(router.currentRoute.value.query)
            detail.value = data
            closeToast()
        }
        onMounted(() => {
            detailGet()
            if (Number(router.currentRoute.value.query.status) === TASK_STATUS.PENDING) {
                confirmMissionDetail(router.currentRoute.value.query)
            }
        })

        return () => (
            <section class="taskDetailMission">
                {detail.value.image && (
                    <div class="taskDetailMission-poster">
                        <img src={detail.value.image} alt="" />
                    </div>
                )}
                <div class="taskDetailMission-content">
                    <div class="taskDetailMission-content-title">{detail.value.title}</div>
                    <div class="taskDetailMission-content-des">
                        <p>{detail.value.tags}</p>
                    </div>
                    <article class="taskDetailMission-content-main" v-html={detail.value.content || '暂无内容'}></article>
                </div>
            </section>
        )
    },
    { name: 'TaskMission', props: componentProps },
)
