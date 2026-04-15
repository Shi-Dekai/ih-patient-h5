import { createNamespace } from '@src/utils/create.ts'
import { GuideCard } from '@src/views/Home/Detail/shared/components/GuideCard.tsx'
import { SingleMetricSummaryCard } from '@src/views/Home/Detail/shared/components/SingleMetricSummaryCard.tsx'
import { TrendChartCard } from '@src/views/Home/Detail/shared/components/TrendChartCard.tsx'

const [, bem] = createNamespace('TaskDetailWeight')

interface RecordedContentProps {
    weight: string
    bodyFat: string
    weightRecordTitle: string
    bodyFatRecordTitle: string
    weightDescriptionText: string
    bodyFatDescriptionText: string
    weightTrendTitle: string
    bodyFatTrendTitle: string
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
        <SingleMetricSummaryCard bem={bem} title={props.weightRecordTitle} descriptionText={props.weightDescriptionText} value={props.weight} unit="kg" />
        <SingleMetricSummaryCard bem={bem} title={props.bodyFatRecordTitle} descriptionText={props.bodyFatDescriptionText} value={props.bodyFat} unit="%" />
        <TrendChartCard bem={bem} title={props.weightTrendTitle} unit="kg" group="体重" names={['体重']} types={['weight_arr_weight']} requestParams={props.requestParams} stackedActions actions={[{ text: props.dateRangeText, onClick: props.onOpenRangePicker }]} />
        <TrendChartCard bem={bem} title={props.bodyFatTrendTitle} unit="%" group="体重" names={['体脂率']} types={['bfr_sgn_rcd_bfr']} requestParams={props.requestParams} stackedActions actions={[{ text: props.dateRangeText, onClick: props.onOpenRangePicker }]} />
        {props.showGuide ? <GuideCard bem={bem} guideTimeText={props.guideTimeText} guideAuthor={props.guideAuthor} guideText={props.guideText} /> : null}
    </>
)

export default RecordedContent
