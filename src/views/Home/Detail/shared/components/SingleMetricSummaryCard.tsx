import { IconCustom } from 'gupo-icons-vue3'

export type MetricStatus = 'high' | 'low' | 'normal' | 'unknown'
interface SingleMetricSummaryCardProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    title: string
    descriptionText: string
    value: string
    unit: string
    editable?: boolean
    metricStatus?: MetricStatus
    onClick?: () => void
}

export const SingleMetricSummaryCard = (props: SingleMetricSummaryCardProps) => (
    <div class={props.bem('summaryCard')} onClick={props.onClick}>
        <div class={props.bem('summaryCardHeader')}>
            <div class={props.bem('summaryCardTitle')}>
                <span class={props.bem('summaryRequired')}>*</span>
                <span>{props.title}</span>
                <span class={props.bem('recordInfo')}>i</span>
            </div>
            <strong class={props.bem('summaryCardValue')}>
                {props.editable ? <IconCustom icon="task/blood-edit" style="margin-right: 8px" /> : null}
                <span class={props.bem('metricValue', { abnormal: props.metricStatus === 'high' || props.metricStatus === 'low' })}>
                    {props.value || '--'}
                </span>
                <small>{props.unit}</small>
            </strong>
        </div>
        <p class={props.bem('summaryCardText')}>{props.descriptionText}</p>
    </div>
)

export default SingleMetricSummaryCard
