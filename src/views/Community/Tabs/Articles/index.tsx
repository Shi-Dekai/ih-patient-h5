import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { getArticles, likeArticle, likeArticleCancel } from '@src/views/Community/server.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('CommunityArticles')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const CommunityArticles = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GpmDataList
                    request={getArticles}
                    listItem={({ item }) => (
                        <div
                            class="communityArticles-card"
                            onClick={() => router.push({ name: 'CommunityDetailArticle', query: { ...router.currentRoute.value.query, hash_id: item.hash_id } })}
                        >
                            <p class="communityArticles-card-title">{item.title}</p>
                            <p class="communityArticles-card-time">
                                <span>健康长兴</span>
                                <span>{item.updated_at}</span>
                            </p>
                            {item.cover_url && (
                                <div class="communityArticles-card-image">
                                    <img style="object-fit: cover;" height="100%" width="100%" src={item.cover_url} alt="" />
                                </div>
                            )}
                            <div class="communityArticles-card-footer">
                                <p>
                                    浏览次数
                                    {item.view_count}
                                    {' '}
                                    次
                                </p>
                                <em
                                    class={item.is_like ? 'active' : ''}
                                    onClick={async (e) => {
                                        e.stopPropagation()
                                        showLoadingToast()
                                        await (item.is_like ? likeArticleCancel : likeArticle)({ hash_id: item.hash_id, type: 1 })
                                        closeToast()
                                        item.like_count += item.is_like ? -1 : 1
                                        item.is_like = item.is_like ? 0 : 1
                                    }}
                                >
                                    <IconCustom icon="like" />
                                    {' '}
                                    {item.like_count}
                                </em>
                            </div>
                        </div>
                    )}
                />
            </div>
        )
    },
    { name, props: componentProps },
)

export default CommunityArticles
