import type { AcuteAttackRecord } from '../server'
import { GpmEmpty, GpmLoading } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { getAcuteAttackPage } from '@src/views/User/AcuteExacerbation/server.ts'
import { formatDate, getAcuteAttackRequestParams, getAttackCauses, getRecordId, getTreatmentInfo, getTreatmentStatus } from '@src/views/User/AcuteExacerbation/utils.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserAcuteExacerbationDetail')

export const UserAcuteExacerbationDetail = defineComponent(
    () => {
        const route = useRoute()
        const storeUser = useStoreUser()
        const loading = ref(false)
        const detail = ref<AcuteAttackRecord | null>(null)
        const recordId = computed(() => `${route.query.id || ''}`.trim())
        const treatment = computed(() => detail.value ? getTreatmentInfo(detail.value) : null)
        const causes = computed(() => getAttackCauses(detail.value?.attack_causes))

        const fetchDetail = async () => {
            if (!recordId.value)
                return

            loading.value = true
            try {
                const { data } = await getAcuteAttackPage({
                    ...getAcuteAttackRequestParams(storeUser),
                    page_num: 1,
                    page_size: 9999,
                })
                detail.value = data.list.find(item => getRecordId(item) === recordId.value) || null
            }
            catch {
                detail.value = null
            }
            finally {
                loading.value = false
            }
        }

        onMounted(fetchDetail)

        return () => (
            <div class={bem()}>
                {
                    loading.value
                        ? (
                                <div class={bem('loading')}>
                                    <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                </div>
                            )
                        : !detail.value || !treatment.value
                                ? <GpmEmpty description="暂无急性加重详情" />
                                : (
                                        <>
                                            <header class={bem('header')}>
                                                <h1>{treatment.value.title}</h1>
                                                <p>
                                                    <span>发作时间：</span>
                                                    {formatDate(detail.value.attack_date)}
                                                </p>
                                            </header>
                                            <main class={bem('content')}>
                                                <section class={bem('card')}>
                                                    <div class={bem('row')}>
                                                        <span>治疗开始时间：</span>
                                                        <strong>{formatDate(detail.value.treatment_start_date)}</strong>
                                                    </div>
                                                    <div class={bem('row')}>
                                                        <span>治疗状态：</span>
                                                        <strong>{getTreatmentStatus(detail.value)}</strong>
                                                    </div>
                                                    {
                                                        Number(detail.value.treatment_status) === 20 && (
                                                            <div class={bem('row')}>
                                                                <span>治疗结束日期：</span>
                                                                <strong>{formatDate(detail.value.treatment_end_date)}</strong>
                                                            </div>
                                                        )
                                                    }
                                                    <div class={bem('divider')} />
                                                    <div class={bem('causeRow')}>
                                                        <span>急性加重诱因：</span>
                                                        <div class={bem('tags')}>
                                                            {
                                                                causes.value.length
                                                                    ? causes.value.map(cause => <em key={cause}>{cause}</em>)
                                                                    : <strong>--</strong>
                                                            }
                                                        </div>
                                                    </div>
                                                </section>
                                            </main>
                                        </>
                                    )
                }
            </div>
        )
    },
    { name },
)

export default UserAcuteExacerbationDetail
