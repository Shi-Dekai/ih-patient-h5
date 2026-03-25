import type { ExtractPublicPropTypes } from 'vue'
import { GpmSkeleton } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { computed, defineComponent, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('GlobalFrame')

const componentProps = {
    url: String,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const GlobalFrame = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const iframeVisible = ref(false)
        const realUrl = computed(() => props.url || route.query.url)
        const iframeUrl = computed(() => {
            const data = decodeURIComponent(realUrl.value as string)
            const url = import.meta.env.VITE_APP_API_URL
            return data?.indexOf('http') === 0
                ? data
                : `${
                    !url.includes('http')
                        ? window.location.origin
                        : ['staging', 'development'].includes(import.meta.env.MODE)
                                ? 'https://demo.group-ds.com'
                                : new URL(url).origin
                }${data}`
        })
        const iframeRef = shallowRef()
        const handleIframeMessage = ({ data }) => {
            const messageType = data.type
            const messageData = data.data || data.query
            if (['bmoResourceMobile_patientSubmitResult_backHome', 'handlePackageBackHome'].includes(messageType)) {
                router.push({ name: 'Home' })
            } else if (messageType === 'bmoPartMobile_evaluate_follow') {
                // 家医随访表单
                router.push({
                    name: 'QuestionnaireFollow',
                    query: { task_id: messageData?.data?.task_id, task_type: messageData?.item.type === 'follow_up_hype' ? 'hypertension' : 'diabetes' },
                })
            }
        }
        onMounted(() => {
            if (!realUrl.value) {
                showDialog({ message: '无效链接' }).then(() => router.back())
                return
            }
            nextTick().then(() => {
                if (iframeRef.value) {
                    iframeRef.value.onload = () => {
                        iframeVisible.value = true
                    }
                }
            })
            window.addEventListener('message', handleIframeMessage)
        })
        onUnmounted(() => {
            window.removeEventListener('message', handleIframeMessage)
        })
        return () => (
            <div class={bem()}>
                <GpmSkeleton loading={!iframeVisible.value} row={10} />
                <iframe v-show={iframeVisible.value} src={iframeUrl.value} class={bem('iframe')} key={iframeUrl.value} ref={iframeRef}></iframe>
            </div>
        )
    },
    { name, props: componentProps },
)

export default GlobalFrame
