import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton, GpmPdfPreview } from '@gupo-mobile/ui'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { getRealURL } from '@src/utils/formmat.ts'
import { downloadFile } from '@src/utils/ykb.ts'
import { getBrowsers, openLink } from 'gupo-utils'
import { computed, defineComponent, onMounted } from 'vue'
import { useRoute } from 'vue-router'

const [name, bem] = createNamespace('GlobalFramePdf')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const GlobalFramePdf = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const pdfUrl = computed(() => getRealURL(route.query.url as string))
        const pdfTitle = computed(() => route.query.pdfTitle)
        const downloadPdf = () => {
            if (getBrowsers().ykbapp && getBrowsers().ios) {
                downloadFile({ fileUrl: pdfUrl.value, fileName: `${pdfTitle.value || 'pdf'}${Date.now()}.pdf` })
            } else {
                openLink(pdfUrl.value)
            }
        }
        onMounted(() => {
            if (!pdfUrl.value) {
                showDialog({ message: '无效链接' }).then(() => router.back())
            }
        })
        return () => (
            <div class={bem()}>
                <GpmPdfPreview showAllPageNumber={false} url={pdfUrl.value} />
                <GpmBottomButton buttons={[
                    { text: '立即下载', onClick: downloadPdf },
                ]}
                />
            </div>
        )
    },
    { name, props: componentProps },
)

export default GlobalFramePdf
