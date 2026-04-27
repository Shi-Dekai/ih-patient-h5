import abnormalTips from '@src/assets/home/abnormal-tips.png'
import imageDoctorAvatar from '@src/assets/svg/avatar-doctor.svg'
import { IndicatorTrendsChart } from '@src/components/IndicatorTrendsChart/index.tsx'
import { getMetricTrendItems } from '@src/components/IndicatorTrendsChart/server.ts'
import { createNamespace } from '@src/utils/create.ts'
import { DoubleMetricSummaryCard } from '@src/views/Home/Detail/shared/components/DoubleMetricSummaryCard.tsx'
import { GuideCard } from '@src/views/Home/Detail/shared/components/GuideCard.tsx'
import { TrendChartCard } from '@src/views/Home/Detail/shared/components/TrendChartCard.tsx'

const [, bem] = createNamespace('TaskDetailBloodPressure')

type MetricStatus = 'high' | 'low' | 'normal' | 'unknown'

interface RecordedContentProps {
    systolicPressure: string
    diastolicPressure: string
    descriptionText: string
    showAlert?: boolean
    alertText?: string
    systolicStatus?: MetricStatus
    diastolicStatus?: MetricStatus
    dateRangeText: string
    showGuide?: boolean
    guideTimeText?: string
    guideAuthor?: string
    guideText?: string
    requestParams: Record<string, any>
    onOpenRangePicker: () => void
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
        <DoubleMetricSummaryCard
            bem={bem}
            title="血压记录"
            descriptionText={props.descriptionText}
            leftValue={props.systolicPressure}
            rightValue={props.diastolicPressure}
            systolicStatus={props.systolicStatus}
            diastolicStatus={props.diastolicStatus}
            unit="mmHg"
        />
        <TrendChartCard
            bem={bem}
            title="血压"
            unit="mmHg"
            group="血压"
            names={['收缩压', '舒张压']}
            types={['stlc_prs_rcd_stlc_prs', 'dtlc_prs_rcd_dtlc_prs']}
            requestParams={props.requestParams}
            actions={[{ text: props.dateRangeText, onClick: props.onOpenRangePicker }]}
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
