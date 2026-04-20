import { GpmSkeleton } from '@src/components/UI'
import { router } from '@src/router'
import { defineComponent, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

export const IframeQuestionnaire = defineComponent((props) => {
    const iframeRef = shallowRef()
    const iframeVisible = ref(false)
    const route = useRoute()

    interface IframeMessageData {
        type: 'submit'
        data?: any
        query?: any
    }
    const handleIframeMessage = ({ data }: MessageEvent<IframeMessageData>) => {
        const messageType = data.type
        const messageData = data.data || data.query
        if (messageType === 'submit') {
            router.back()
        }
    }
    onMounted(() => {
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
        <div class="iframeQuestionnaire">
            <GpmSkeleton loading={!iframeVisible.value} row={10} />
            <iframe v-show={iframeVisible.value} src={decodeURIComponent(props.url || route.query.url)} class="iframeQuestionnaire-frame" ref={iframeRef}></iframe>
        </div>
    )
}, { props: ['url'] })

export default IframeQuestionnaire
