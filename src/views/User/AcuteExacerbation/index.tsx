import type { AcuteAttackRecord, AcuteAttackStatistic } from './server'
import { GpmDataList } from '@gupo-mobile/ui'
import { GpmIcon } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { getAcuteAttackPage, getAcuteAttackStatistic } from '@src/views/User/AcuteExacerbation/server.ts'
import { formatDate, getAcuteAttackRequestParams, getRecordId, getTreatmentInfo } from '@src/views/User/AcuteExacerbation/utils.ts'
import { defineComponent, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserAcuteExacerbation')

const emptyStatistic = (): AcuteAttackStatistic => ({
    mild_count: 0,
    moderate_count: 0,
    severe_count: 0,
    total_count: 0,
})

export const UserAcuteExacerbation = defineComponent(
    () => {
        const router = useRouter()
        const storeUser = useStoreUser()
        const statistic = ref(emptyStatistic())
        const requestParams = getAcuteAttackRequestParams(storeUser)

        const fetchStatistic = async () => {
            const { data } = await getAcuteAttackStatistic(requestParams)
            statistic.value = data
        }

        const handleDetail = (item: AcuteAttackRecord) => {
            router.push({
                name: 'AcuteExacerbationDetail',
                query: { id: getRecordId(item) },
            })
        }

        onMounted(() => {
            fetchStatistic().catch(() => {
                statistic.value = emptyStatistic()
            })
        })

        return () => (
            <div class={bem()}>
                <section class={bem('summary')}>
                    <h2>近一年数据</h2>
                    <div class={bem('summaryData')}>
                        <div>
                            <strong>{statistic.value.severe_count}</strong>
                            <span>重度/次</span>
                        </div>
                        <div>
                            <strong>{statistic.value.moderate_count}</strong>
                            <span>中度/次</span>
                        </div>
                        <div>
                            <strong>{statistic.value.mild_count}</strong>
                            <span>轻度/次</span>
                        </div>
                    </div>
                </section>

                <GpmDataList
                    request={getAcuteAttackPage}
                    requestParams={requestParams}
                    itemKey="id"
                    emptyDescription="暂无急性加重记录"
                    listItem={({ item }: { item: AcuteAttackRecord }) => {
                        const treatment = getTreatmentInfo(item)

                        return (
                            <section class={bem('record')} key={getRecordId(item)}>
                                <h3>
                                    <span>发作日期：</span>
                                    {formatDate(item.attack_date)}
                                </h3>
                                <article class={bem('card', { severe: treatment.severity === 'severe' })}>
                                    <div class={bem('cardTitle')}>
                                        <span class={bem('tag', treatment.severity)}>{treatment.severityText}</span>
                                        <strong>{treatment.title}</strong>
                                    </div>
                                    <div class={bem('cardFooter')}>
                                        <p>
                                            <span>治疗开始日期：</span>
                                            {formatDate(item.treatment_start_date)}
                                        </p>
                                        <button type="button" onClick={() => handleDetail(item)}>
                                            查看详情
                                            <GpmIcon name="arrow" />
                                        </button>
                                    </div>
                                </article>
                            </section>
                        )
                    }}
                />
            </div>
        )
    },
    { name },
)

export default UserAcuteExacerbation
