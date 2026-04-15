import { createNamespace } from '@src/utils/create.ts'
import { GuideCard } from '@src/views/Home/Detail/shared/components/GuideCard.tsx'
import { SingleMetricSummaryCard } from '@src/views/Home/Detail/shared/components/SingleMetricSummaryCard.tsx'
import { TrendChartCard } from '@src/views/Home/Detail/shared/components/TrendChartCard.tsx'

const [, bem] = createNamespace('TaskDetailWaistline')

interface RecordedContentProps {
    waistline: string
    recordTitle: string
    descriptionText: string
    dateRangeText: string
    trendTitle: string
    showGuide?: boolean
    guideTimeText?: string
    guideAuthor?: string
    guideText?: string
    requestParams: Record<string, any>
    onOpenRangePicker: () => void
}

export const RecordedContent = (props: RecordedContentProps) => (
    <>
        <SingleMetricSummaryCard
            bem={bem}
            title={props.recordTitle}
            descriptionText={props.descriptionText}
            value={props.waistline}
            unit="cm"
        />
        <TrendChartCard
            bem={bem}
            title={props.trendTitle}
            unit="cm"
            group="腰围"
            names={['腰围']}
            types={['waist_arr_waist']}
            requestParams={props.requestParams}
            stackedActions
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
