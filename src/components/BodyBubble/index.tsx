import type { BubbleList } from '@src/views/HealthProfile/server.ts'
import type { ExtractPublicPropTypes, PropType } from 'vue'
import { formatTime } from '@src/utils/time.ts'
import { getBubble } from '@src/views/HealthProfile/server.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { shuffle } from 'gupo-utils'
import { defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const componentProps = {
    year: {
        type: Number,
    },
    onNav: {
        type: Function as PropType<(a: number) => void>,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const BodyBubble = defineComponent(
    (props: ComponentProps) => {
        const bubbleList = ref<BubbleList[]>([])
        const updateTime = ref('')

        const bubbleGet = async () => {
            const { data } = await getBubble({ year: props.year })
            // 打乱并过滤颜色大于 2 的气泡
            bubbleList.value = shuffle(data.list.reduce((a, b) => (a.filter(v => v.color === b.color).length >= 2 ? a.concat([]) : a.concat(b)), [] as BubbleList[]))
            updateTime.value = typeof data.uptime === 'number' ? formatTime({ time: data.uptime }) as string : data.uptime
        }

        onMounted(() => {
            bubbleGet()
        })

        return () => (
            <div class="bodyWrapper">
                <div class="bodyWrapper-imageWrapper">
                    <IconCustom icon="healthyProfile/body" />
                </div>
                <ul class="bodyWrapper-bubbleList">
                    {bubbleList.value.map((item, index) => (
                        <li
                            key={index}
                            class={['bodyWrapper-bubbleList-item', `item${index + 1}`]}
                            onClick={() => props.onNav?.(3)}
                        >
                            <p>
                                <span>
                                    {item.name}
                                    {' '}
                                    {item.value}
                                </span>
                            </p>
                        </li>
                    ))}
                </ul>
                <p class="bodyWrapper-tips">
                    数据更新时间：
                    {updateTime.value}
                </p>
            </div>
        )
    },
    { name: 'BodyBubble', props: componentProps },
)
