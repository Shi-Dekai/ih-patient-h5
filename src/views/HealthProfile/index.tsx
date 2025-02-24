import type { ExtractPublicPropTypes } from 'vue'
import { GpmTab, GpmTabs } from '@src/components/UI'
import RadarLoading from '@src/views/HealthProfile/components/RadarLoading'
import UserHeader from '@src/views/HealthProfile/components/UserHeader'
import { menuMap } from '@src/views/HealthProfile/dict.ts'
import { defineComponent, onBeforeMount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const loading = ref(true)
        const activeIndex = ref('0')

        const loadingDone = () => {
            loading.value = false
        }

        onBeforeMount(() => {
            activeIndex.value = route.query.tab as string
        })

        onMounted(() => {
            if (route.query.skipScan === '1') {
                loadingDone()
            }
        })

        return () => (
            <div class="healthProfile">
                <RadarLoading onDone={loadingDone} v-show={loading.value} />
                <UserHeader />
                <GpmTabs
                    sticky
                    line-width="1.4em"
                    v-model={activeIndex.value}
                    color="#1de1bc"
                    title-inactive-color="#878791"
                    title-active-color="#1C1C1C"
                >
                    {menuMap.map((item, index) => (
                        <GpmTab key={item.title} title={item.title} name={item.icon}>
                            <item.component typeIndex={index} />
                        </GpmTab>
                    ))}
                </GpmTabs>
            </div>
        )
    },
    { name: 'HealthProfile', props: componentProps },
)
