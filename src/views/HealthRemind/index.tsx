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
                        ['全部', '待办任务', '健康提醒'].map(v => (
                            <GpmTab title={v}>
                                <div class="healthRemind-list">
                                    <GpmDataList
                                        request={getHealthyRemindList}
                                        requestParams={{
                                            'passthrough[msg_tag]': JSON.stringify(storeApp.diseaseParams),
                                            'template_id': v === '待办任务'
                                                ? [
                                                        '44c1e72c6e094639b946a3c3aceaf777',
                                                        '942335cec51b452b817c362da0f1f532',
                                                    ].join(',') : v === '健康提醒'
                                                        ? [
                                                                '2563a0b4799044a898abe2c96413140b',
                                                                '4c895b90d12f47f78cdd08fe2d836aa4',
                                                                '5b1004fa5f6e4950b55da5166d22aabf',
                                                                '68c5e34fd1b24994a427d0df63f2c7bc',
                                                                '6c3da1764a3c4f54a8efe3ccb753f67b',
                                                                '6f69c394c99347e79fe8d100b29f5dea',
                                                                'a8df4858783e4eb98933b3278109c531',
                                                                'ad0f93c78f384fb388708161e8c37dde',
                                                                'c7f6023b1d0f47bf9271a70760113021',
                                                                'c9cab6d306e246c2bfa6a95800081c97',
                                                                'cae3d0ec9be74a529b89eae7790f7494',
                                                                'd340c033ce594013aa8007f7aaa4d3e2',
                                                                'e5bea5964bc147949df4db4d67b17346',
                                                                'ee03871590264e1291b7c7ec3a080ae8',
                                                                'fbba78d3691746508184beb1a01ccffd',
                                                                'zkqjvxplmndcrtfywbhgsaouiepqlmnx',
                                                                'xqjfzmnrpybwktdulvahgecosiubvsap',
                                                                'vrnxqjzmypbctuehsfgdakiowclthbpw',
                                                                'gtlwhefioyqavbpnzscmujrkdxcprdab',
                                                                'templateCode3uHVuixl4',
                                                                'templateCode4uwjntyL9',
                                                                'templateCodeaO5HjGXAi',
                                                                'templateCodeCE9okjBkN',
                                                            ].join(',') : undefined,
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
