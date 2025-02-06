<script lang="tsx">
import { GpmEmpty } from '@src/components/UI'
import { defineComponent } from 'vue'
import { useRoute } from 'vue-router'

export default defineComponent(
    () => {
        const route = useRoute()
        const errorMap = {
            403: {
                image: 'error',
                description: '请退出重新登录',
            },
            404: {
                customImg: '404',
                description: '请求的页面不存在',
            },
        }
        return () => (
            <section class="authError">
                {
                    // @ts-expect-error routeQueryType
                    <GpmEmpty {...(errorMap[route.query.type] || {})} />
                }
            </section>
        )
    },
    {
        name: 'AuthError',
    },
)
</script>

<style lang="scss" scoped></style>
