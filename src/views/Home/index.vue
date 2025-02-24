<script lang="tsx">
import { GpmDemoButtonTsx, useGpmDataList } from '@gupo-mobile/ui'
import GlobalTabbar from '@src/components/GlobalTabbar'
import { GpmEmpty } from '@src/components/UI'
import { usePopup } from '@src/hooks/usePopup'
import { IconCustom, IconLoadingOutlined } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'

export default defineComponent(
    () => {
        const { Popup, showPopup } = usePopup()
        const { GpmDataList, initList } = useGpmDataList()
        const request = async (): Promise<{ data: number[] }> => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({
                        data: [...Array.from({ length: 20 })].map(() => Number.parseInt(`${Math.random() * 100}`) + 1),
                    })
                }, 2000)
            })
        }
        return () => (
            <section class="home">
                <GpmEmpty title="我是标题" description="我是描述">sdfsdf</GpmEmpty>
                <GpmDataList<number> request={request} listItem={({ item }) => <div>{item}</div>} />
                <GpmDemoButtonTsx />
                <IconCustom icon="calendar" color="red" size="50" />
                <IconLoadingOutlined color="red" spin size="100" />
                <h1 onClick={showPopup}>首页</h1>
                <b onClick={initList}>123</b>
                <Popup round>
                    <h1>im alert</h1>
                </Popup>
                <GlobalTabbar />
            </section>
        )
    },
    {
        name: 'Home',
    },
)
</script>

<style lang="scss" scoped></style>
