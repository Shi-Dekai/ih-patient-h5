<script lang="tsx">
import GlobalTabbar from '@src/components/GlobalTabbar'
import { defineComponent } from 'vue'

export default defineComponent(
    () => {
        return () => (
            <section class="user">
                <h1>User</h1>
                <GlobalTabbar />
            </section>
        )
    },
    {
        name: 'User',
    },
)
</script>

<style lang="scss" scoped></style>
