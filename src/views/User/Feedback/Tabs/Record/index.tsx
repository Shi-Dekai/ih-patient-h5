import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { GpmImage, GpmLoading } from '@src/components/UI'
import { showImagePreview } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { getFeedbackList } from '@src/views/User/Feedback/server.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserFeedbackRecord')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserFeedbackRecord = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GpmDataList
                    request={getFeedbackList}
                    listItem={({ item }) => (
                        <GlobalCard>
                            <p class={bem('item')}>
                                <label>状态</label>
                                {{ 0: '未处理', 1: '已处理' }[item.answer_status]}
                            </p>
                            <p class={bem('item')}>
                                <label>反馈内容</label>
                                { item.content }
                            </p>
                            <p class={bem('item')}>
                                <label>图片</label>
                                {
                                    item.imgs?.length ? item.imgs.map((v, i) => (
                                        <div key={v} class={bem('item-image')} onClick={() => showImagePreview({ images: item.imgs, startPosition: i })}>
                                            <GpmImage width="100%" height="100%" src={v} fit="cover">
                                                {{
                                                    loading: () => <GpmLoading type="spinner" size="20" />,
                                                }}
                                            </GpmImage>
                                        </div>
                                    )) : '暂无'
                                }
                            </p>
                            <p class={bem('item')}>
                                <label>反馈时间</label>
                                { item.apply_at }
                            </p>
                            {
                                !!item.answer_text
                                && (
                                    <p class={bem('item')}>
                                        <label>回复意见</label>
                                        { item.answer_text }
                                    </p>
                                )
                            }
                            {
                                !!item.answer_at
                                && (
                                    <p class={bem('item')}>
                                        <label>回复时间</label>
                                        { item.answer_at }
                                    </p>
                                )
                            }
                        </GlobalCard>
                    )}
                />
            </div>
        )
    },
    { name, props: componentProps },
)
