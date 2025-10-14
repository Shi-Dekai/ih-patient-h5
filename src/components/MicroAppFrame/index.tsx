import type { ExtractPublicPropTypes } from 'vue'
import { router } from '@src/router'
import { showDialog } from '@src/utils/dialog'
import { computed, defineComponent, onMounted } from 'vue'
import { useRoute } from 'vue-router'

export const microAppFrameProps = {
    name: String,
    url: String,
    data: Object,
} as const

export type MicroAppFrameProps = ExtractPublicPropTypes<typeof microAppFrameProps>

export const MicroAppFrame = defineComponent(
    (props: MicroAppFrameProps, context) => {
        const route = useRoute()
        const realName = computed(() => {
            const randomName = `microAppGuarantee`
            return props.name && /[\u4E00-\u9FA5]/.test(props.name) ? randomName : props.name || randomName
        })
        const realUrl = computed(() => props.url || route.query.url)

        const microUrl = computed(() => {
            const data = decodeURIComponent(realUrl.value as string)
            const url
                = data?.indexOf('http') === 0
                    ? data
                    : `${
                        !import.meta.env.VITE_APP_API_URL.includes('http')
                            ? window.location.origin
                            : ['staging', 'development'].includes(import.meta.env.mode)
                                    ? 'https://demo.group-ds.com'
                                    : new URL(import.meta.env.VITE_APP_API_URL).origin
                    }${data}`
            const hash = new URL(url).hash
            return {
                hash,
                url: url.replace(hash, ''),
            }
        })
        const handleDataChange = (event: any) => {
            context.emit('datachange', event.detail?.data)
        }
        onMounted(() => {
            if (!realUrl.value) {
                showDialog({ message: '无效链接' }).then(() => router.back())
            }
        })
        return () => (
            <micro-app
                name={realName.value}
                iframe
                url={microUrl.value.url}
                default-page={microUrl.value.hash}
                onDatachange={handleDataChange}
                data={props.data || {}}
            />
        )
    },
    { name: 'MicroAppFrame', props: microAppFrameProps },
)
