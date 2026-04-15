import type { ArticleDetail } from '@src/views/Community/server'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { getArticleDetail } from '@src/views/Community/server'
import { defineComponent, ref } from 'vue'
import { useRoute } from 'vue-router'
import './style.scss'

export default defineComponent(
    () => {
        const route = useRoute()
        const detail = ref<Partial<ArticleDetail>>({})
        const getDetail = async () => {
            showOverlayLoadingToast()
            const { data } = await getArticleDetail(route.query)
            closeToast()
            detail.value = data
        }
        getDetail()
        return () => (
            <section class="articleCenterDetail">
                {detail.value.cover_url && (
                    <div class="articleCenterDetail-poster">
                        <img src={detail.value.cover_url} alt="" />
                    </div>
                )}
                <div class="articleCenterDetail-content">
                    <div class="articleCenterDetail-content-title">{detail.value.title}</div>
                    <div class="articleCenterDetail-content-des">
                        {/* <p>{ detail.value.publisher }</p> */}
                        <p>{detail.value.updated_at}</p>
                    </div>
                    <article class="articleCenterDetail-content-main" v-html={detail.value.content}></article>
                </div>
            </section>
        )
    },
    { name: 'ArticleCenterDetail' },
)
