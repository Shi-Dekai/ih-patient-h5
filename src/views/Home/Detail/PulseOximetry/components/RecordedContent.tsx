import type { IndicatorTrendItem } from '@src/components/IndicatorTrendsChart/server.ts'
import type { MetricStats } from '../utils.ts'
import abnormalTips from '@src/assets/home/abnormal-tips.png'
import { createNamespace } from '@src/utils/create.ts'
import { GuideCard } from '@src/views/Home/Detail/shared/components/GuideCard.tsx'
import { SingleMetricSummaryCard } from '@src/views/Home/Detail/shared/components/SingleMetricSummaryCard.tsx'
import { TrendChartCard } from '@src/views/Home/Detail/shared/components/TrendChartCard.tsx'
import { ALERT_TEXT, DESCRIPTION_TEXT, RECORD_TITLE, SPO_METRIC_TYPE, TREND_TITLE } from '../constants.ts'

const [, bem] = createNamespace('TaskDetailPulseOximetry')

interface RecordedContentProps {
    value: string
    latestTimeText?: string
    dateRangeText: string
    stats: MetricStats
    showGuide?: boolean
    guideTimeText?: string
    guideAuthor?: string
    guideText?: string
    requestParams: Record<string, any>
    onOpenRangePicker: () => void
    onTrendDataChange: (data: IndicatorTrendItem[][]) => void
}

const renderStats = (stats: MetricStats) => (
    <div class={bem('stats')}>
        <div class={bem('statsItem')}>
            <strong>
                {stats.max}
                <small>%</small>
            </strong>
            <span>最高值</span>
        </div>
        <div class={bem('statsItem')}>
            <strong>
                {stats.min}
                <small>%</small>
            </strong>
            <span>最低值</span>
        </div>
        <div class={bem('statsItem')}>
            <strong>
                {stats.avg}
                <small>%</small>
            </strong>
            <span>平均值</span>
        </div>
    </div>
)

export const RecordedContent = (props: RecordedContentProps) => (
    <>
        <div class={bem('alertCard')}>
            <div class={bem('alertTitle')}>
                <img width="15" height="15" src={abnormalTips} alt="" />
                <span>异常提醒</span>
            </div>
            <div class={bem('alertText')}>{ALERT_TEXT}</div>
        </div>

        <SingleMetricSummaryCard
            bem={bem}
            title={RECORD_TITLE}
            descriptionText={props.latestTimeText ? `最近测量：${props.latestTimeText}` : DESCRIPTION_TEXT}
            metricStatus="low"
            value={props.value}
            unit="%"
        />

        <TrendChartCard
            bem={bem}
            title={TREND_TITLE}
            unit="（%）"
            group="血氧"
            names={['血氧SPO₂']}
            types={[SPO_METRIC_TYPE]}
            requestParams={props.requestParams}
            actions={[{ text: props.dateRangeText, onClick: props.onOpenRangePicker }]}
            footer={renderStats(props.stats)}
            onDataChange={props.onTrendDataChange}
        />

        {
            props.showGuide
                ? (
                        <GuideCard
                            bem={bem}
                            guideTimeText={props.guideTimeText}
                            guideAuthor={props.guideAuthor}
                            guideText={props.guideText}
                        />
                    )
                : null
        }
    </>
)

export default RecordedContent
