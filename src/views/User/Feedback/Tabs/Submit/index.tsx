import type { GpmUploaderFileListItem } from '@src/components/UI'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmBottomButton } from '@gupo-mobile/ui'
import { uploadFile } from '@src/api/modules/auth.ts'
import { GpmField, GpmUploader } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { showLoadingToast, showSuccessToast } from '@src/utils/toast.ts'
import { feedback } from '@src/views/User/Feedback/server.ts'
import { defineComponent, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserFeedbackSubmit')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserFeedbackSubmit = defineComponent(
    (props: ComponentProps) => {
        const router = useRouter()
        const fileList = ref<GpmUploaderFileListItem[]>([])
        const formData = reactive({
            text: '',
        })

        return () => (
            <div class={bem()}>
                <GpmField
                    required
                    v-model={formData.text}
                    rows="5"
                    autosize={{ maxHeight: 180 }}
                    label="反馈内容"
                    type="textarea"
                    maxlength="500"
                    placeholder="详细描述你的反馈内容，图片可在下方添加"
                    show-word-limit
                />
                <div class="imageUploader">
                    <GpmUploader class="customUploader" upload-icon="plus" v-model={fileList.value} multiple max-count="9" />
                </div>
                <GpmBottomButton
                    buttons={[
                        {
                            text: '提交反馈',
                            onClick: async () => {
                                showLoadingToast()
                                Promise.allSettled(fileList.value.map((v) => {
                                    const formData = new FormData()
                                    formData.append('file', v.file!)
                                    formData.append('group', 'feedback')
                                    return uploadFile(formData)
                                })).then(async (res) => {
                                    await feedback({
                                        ...formData,
                                        img_ids: res
                                            .map(v => v.status === 'fulfilled' && v.value.data.upload_id)
                                            .filter(Boolean)
                                            .join(','),
                                    })
                                    showSuccessToast({ message: '提交成功', onClose: () => router.back() })
                                })
                            },
                        },
                    ]}
                />
            </div>
        )
    },
    { name, props: componentProps },
)
