import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { commonRequest } from '@src/api/modules/auth'
import GlobalTabbar from '@src/components/GlobalTabbar'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { useStoreApp } from '@src/store/modules/app.ts'
import { getRealData, handleButtonClick } from '@src/utils/config'
import RemindCard from '@src/views/HealthRemind/components/RemindCard'
import { getHealthyRemindList } from '@src/views/HealthRemind/server'
import { defineComponent, ref } from 'vue'
import './styles.scss'

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const storeApp = useStoreApp()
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
                        [{ title: '全部' }, { title: '待办任务', type: 'task' }, { title: '健康提醒', type: 'schedule' }].map(v => (
                            <GpmTab title={v.title}>
                                <div class="healthRemind-list">
                                    <GpmDataList
                                        request={getHealthyRemindList}
                                        requestParams={{
                                            'passthrough[msg_tag]': JSON.stringify(storeApp.diseaseParams),
                                            'msg_group': v.type,
                                        }}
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
