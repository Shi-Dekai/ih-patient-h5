import { GpmTextTrim, GpmTitle } from '@gupo-mobile/ui'
import { router } from '@src/router'
import { getRealData } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { getHealthyRemindCurtailList, getUnreadCount } from '@src/views/HealthRemind/server.ts'
import { IconRightOutlined } from 'gupo-icons-vue3'
import { type ExtractPublicPropTypes, onActivated, ref } from 'vue'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('homeTodoList')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const HomeTodoList = defineComponent(
    (props: ComponentProps) => {
        const unreadCount = ref(0)
        const unreadCountGet = async () => {
            const { data } = await getUnreadCount()
            unreadCount.value = data.un_read_num
        }
        const list = ref([])
        const listGet = async () => {
            const { data } = await getHealthyRemindCurtailList({ page: 1, per_page: 3 })
            list.value = data.list || data || []
        }
        onActivated(() => {
            listGet()
            unreadCountGet()
        })
        return () => (
            <div class={bem()}>
                <div class={bem('header')}>
                    <div class={bem('header-title')}>
                        <GpmTitle text="健康提醒" />
                        {
                            !!unreadCount.value
                            && <span class="tag">{unreadCount.value}</span>
                        }
                    </div>
                    <div class={bem('header-extra')}>
                        {
                            list.value.length
                                ? (
                                        <span onClick={() => router.push({ name: 'HealthRemind' })}>
                                            更多
                                            <IconRightOutlined />
                                        </span>
                                    )
                                : <span>暂无提醒</span>
                        }
                    </div>
                </div>
                <div class={bem('content')}>
                    {
                        list.value.map(item => (
                            <div key={item.notice_id} class={bem('content-item')}>
                                <em>
                                    <span>
                                        { getRealData(item).type }
                                        {' '}
                                    </span>
                                </em>
                                <GpmTextTrim text={getRealData(item).content} lineClamp={2} exercisable={false} />
                            </div>
                        ))
                    }
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default HomeTodoList
