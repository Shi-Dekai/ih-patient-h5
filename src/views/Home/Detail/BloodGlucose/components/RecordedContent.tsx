import abnormalTips from '@src/assets/home/abnormal-tips.png'
import imageDoctorAvatar from '@src/assets/svg/avatar-doctor.svg'
import { IndicatorTrendsChart } from '@src/components/IndicatorTrendsChart/index.tsx'
import { getMetricTrendItems } from '@src/components/IndicatorTrendsChart/server.ts'
import { createNamespace } from '@src/utils/create.ts'
import { GuideCard } from '@src/views/Home/Detail/shared/components/GuideCard.tsx'
import { SingleMetricSummaryCard } from '@src/views/Home/Detail/shared/components/SingleMetricSummaryCard.tsx'
import { TrendChartCard } from '@src/views/Home/Detail/shared/components/TrendChartCard.tsx'

const [, bem] = createNamespace('TaskDetailBloodGlucose')

type MetricStatus = 'high' | 'low' | 'normal' | 'unknown'

interface RecordedContentProps {
    bloodGlucose: string
    recordTitle: string
    descriptionText: string
    showAlert?: boolean
    alertText?: string
    metricStatus?: MetricStatus
    dateRangeText: string
    typeFilterText: string
    chartNames: string[]
    chartTypes: string[]
    showGuide?: boolean
    guideTimeText?: string
    guideAuthor?: string
    guideText?: string
    requestParams: Record<string, any>
    onOpenRangePicker: () => void
    onOpenTypePicker: () => void
}

export const RecordedContent = (props: RecordedContentProps) => (
    <>
        {
            props.showAlert && props.alertText
                ? (
                        <div class={bem('alertCard')}>
                            <div class={bem('alertTitle')}>
                                <img width="15" height="15" src={abnormalTips} alt="" />
                                <span>异常提醒</span>
                            </div>
                            <div class={bem('alertText')}>{props.alertText}</div>
                        </div>
                    )
                : null
        }
        <SingleMetricSummaryCard
            bem={bem}
            title={props.recordTitle}
            descriptionText={props.descriptionText}
            value={props.bloodGlucose}
            unit="mmol/L"
        />
        <TrendChartCard
            bem={bem}
            title="血糖趋势变化"
            unit="mmol/L"
            group="血糖"
            names={props.chartNames}
            types={props.chartTypes}
            requestParams={props.requestParams}
            stackedActions
            actions={[
                { text: props.dateRangeText, onClick: props.onOpenRangePicker },
                { text: props.typeFilterText, onClick: props.onOpenTypePicker },
            ]}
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
