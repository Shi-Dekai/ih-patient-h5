import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { commonRequest } from '@src/api/modules/auth'
import GlobalTabbar from '@src/components/GlobalTabbar'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { getRealData, handleButtonClick } from '@src/utils/config'
import RemindCard from '@src/views/HealthRemind/components/RemindCard'
import { getHealthyRemindList } from '@src/views/HealthRemind/server'
import { defineComponent, ref } from 'vue'
import './styles.scss'

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const readState = ref<Record<string, boolean>>({})

        const isRead = (data: any) => Boolean(data?.isRead) || Boolean(data?.noticeId && readState.value[data.noticeId])

        const handleCardClick = (data: any) => {
            if (data?.click?.trigger) {
                if (data?.noticeId) {
                    readState.value[data.noticeId] = true
                }

                if (data?.click?.type === 'api') {
                    commonRequest(data.click.request)
                }
            }
        }

        return () => (
            <section class="healthRemind">
                <GpmTabs>
                    {
                        ['全部', '待办任务', '健康提醒'].map(v => (
                            <GpmTab title={v}>
                                <div class="healthRemind-list">
                                    <GpmDataList
                                        request={getHealthyRemindList}
                                        requestParams={{ template_id: v === '待办任务' ? '44c1e72c6e094639b946a3c3aceaf777,942335cec51b452b817c362da0f1f532' : undefined }}
                                        listItem={({ item }) => {
                                            const cardData = getRealData(item)
                                            return (
                                                <RemindCard
                                                    {...cardData}
                                                    isRead={isRead(cardData)}
                                                    onButtonClick={handleButtonClick}
                                                    onClick={() => handleCardClick(cardData)}
                                                />
                                            )
                                        }}
                                    />
                                </div>
                            </GpmTab>
                        ))
                    }
                </GpmTabs>
                <GlobalTabbar />
            </section>
        )
    },
    { name: 'HealthRemind', props: componentProps },
)
