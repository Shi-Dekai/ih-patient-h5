import type { ExtractPublicPropTypes } from 'vue'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { getHealthyRemindDetailMission } from '@src/views/HealthRemind/server.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const detail = ref<Record<any, any>>({})

        const content = computed(() => [].concat(detail.value.content || []))

        const getHealthyRemindDetail = async () => {
            showOverlayLoadingToast()
            const { data } = await getHealthyRemindDetailMission(route.query)
            detail.value = data
            closeToast()
        }

        onMounted(() => {
            getHealthyRemindDetail()
        })

        return () => (
            <section class="healthRemindMission">
                {detail.value.image && (
                    <div class="healthRemindMission-poster">
                        <img src={detail.value.image} alt="" />
                    </div>
                )}
                <div class="healthRemindMission-content">
                    <div class="healthRemindMission-content-title">{detail.value.title}</div>
                    <div class="healthRemindMission-content-des">
                        <p>{detail.value.time}</p>
                    </div>
                    {content.value.map((item, index) => (
                        <article key={index} class="healthRemindMission-content-main" v-html={item}></article>
                    ))}
                </div>
            </section>
        )
    },
    { name: 'HealthRemindArticle', props: componentProps },
)
