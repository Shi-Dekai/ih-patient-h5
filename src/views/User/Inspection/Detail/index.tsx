import type { ExamReportItem, TestReportDetailItem, TestReportGroupItem } from '@src/views/User/Inspection/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmEmpty } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { computed, defineComponent } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserInspectionDetail')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const parseQueryData = <T,>(value: unknown): T | null => {
    if (typeof value !== 'string')
        return null

    try {
        return JSON.parse(value) as T
    } catch {
        return null
    }
}

export const UserInspectionDetail = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const itemType = computed(() => route.query.itemType === 'test' ? 'test' : 'exam')
        const examData = computed(() => parseQueryData<ExamReportItem>(route.query.data))
        const testData = computed(() => parseQueryData<TestReportGroupItem>(route.query.data))
        const testItems = computed(() => testData.value?.items || [])

        const getResultStatus = (item: TestReportDetailItem) => {
            if (item.rslt_dcd_nm?.includes('低'))
                return 'low'
            if (item.rslt_dcd_nm?.includes('高'))
                return 'high'
            return ''
        }

        return () => (
            <div class={bem()}>
                {itemType.value === 'exam'
                    ? (
                            <>
                                <div class={bem('header')}>
                                    <div class="header-top">
                                        <h1 class="header-title">{examData.value?.report_title || examData.value?.exam_item_name || '-'}</h1>
                                        <span class="header-type">检查</span>
                                    </div>
                                    <div class="header-info">
                                        <p class="info-item">
                                            <span class="info-label">来源:</span>
                                            <span class="info-value">{examData.value?.source_hospital || '-'}</span>
                                        </p>
                                        <p class="info-item">
                                            <span class="info-label">申请医生:</span>
                                            <span class="info-value">{examData.value?.apply_doctor || '-'}</span>
                                        </p>
                                        <p class="info-item">
                                            <span class="info-label">报告时间:</span>
                                            <span class="info-value">{examData.value?.report_time || examData.value?.exam_time || '-'}</span>
                                        </p>
                                    </div>
                                </div>

                                <div class={bem('content')}>
                                    <div class="detail-card">
                                        <div class="detail-card__row">
                                            <span class="detail-card__label">检查结果</span>
                                            <span class="detail-card__value">{examData.value?.exam_item_result || '-'}</span>
                                        </div>
                                        <div class="detail-card__row">
                                            <span class="detail-card__label">医学影像</span>
                                            <span class="detail-card__value">{examData.value?.exam_rpt_rslt_objct || '-'}</span>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )
                    : (
                            <>
                                <div class={bem('header')}>
                                    <div class="header-top">
                                        <h1 class="header-title">{testData.value?.test_itm_nm || '-'}</h1>
                                        <span class="header-type">检验</span>
                                    </div>
                                    <div class="header-info">
                                        <p class="info-item">
                                            <span class="info-label">来源:</span>
                                            <span class="info-value">{testData.value?.mdc_org_nm || '-'}</span>
                                        </p>
                                        <p class="info-item">
                                            <span class="info-label">申请医生:</span>
                                            <span class="info-value">{testData.value?.test_doctor || testItems.value[0]?.test_dct_nm || '-'}</span>
                                        </p>
                                        <p class="info-item">
                                            <span class="info-label">报告时间:</span>
                                            <span class="info-value">{testData.value?.test_rpt_dt || '-'}</span>
                                        </p>
                                    </div>
                                </div>

                                <div class={bem('content')}>
                                    {testItems.value.length === 0
                                        ? (
                                                <GpmEmpty description="暂无数据" />
                                            )
                                        : (
                                                <div class="test-table">
                                                    <div class="test-table__header">
                                                        <div class="test-table__col test-table__col--name">项目名称</div>
                                                        <div class="test-table__col test-table__col--result">结果</div>
                                                    </div>
                                                    {testItems.value.map(item => (
                                                        <div class="test-table__row" key={item.test_chd_itm_cd || item.test_chd_itm_nm}>
                                                            <div class="test-table__col test-table__col--name">
                                                                <div class="item-name">{item.test_chd_itm_nm || '-'}</div>
                                                                <div class="item-ref">
                                                                    参考范围:
                                                                    {' '}
                                                                    {item.rfrc_vlu || '-'}
                                                                </div>
                                                            </div>
                                                            <div class="test-table__col test-table__col--result">
                                                                <div class="item-result">
                                                                    {getResultStatus(item) === 'low' && <span class="status-icon status-icon--low">↓</span>}
                                                                    {getResultStatus(item) === 'high' && <span class="status-icon status-icon--high">↑</span>}
                                                                    {item.test_rslt || item.test_rslt_vlu || '-'}
                                                                </div>
                                                                <div class="item-unit">{item.test_rslt_vlu_unt || item.rslt_dcd_nm || '-'}</div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                </div>
                            </>
                        )}
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserInspectionDetail
