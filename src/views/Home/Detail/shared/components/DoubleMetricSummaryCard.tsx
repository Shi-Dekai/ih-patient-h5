import type { MetricStatus } from '@src/views/Home/Detail/shared/components/SingleMetricSummaryCard.tsx'
import { IconCustom } from 'gupo-icons-vue3'

interface DoubleMetricSummaryCardProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    title: string
    descriptionText: string
    leftValue: string
    rightValue: string
    systolicStatus?: MetricStatus
    diastolicStatus?: MetricStatus
    unit: string
    editable?: boolean
    onClick?: () => void
}

export const DoubleMetricSummaryCard = (props: DoubleMetricSummaryCardProps) => (
    <div class={props.bem('summaryCard')} onClick={props.onClick}>
        <div class={props.bem('summaryCardHeader')}>
            <div class={props.bem('summaryCardTitle')}>
                <span class={props.bem('summaryRequired')}>*</span>
                <span>{props.title}</span>
                <span class={props.bem('recordInfo')}>i</span>
            </div>
            <strong class={props.bem('summaryCardValue')}>
                {props.editable ? <IconCustom icon="task/blood-edit" style="margin-right: 8px" /> : null}
                {props.leftValue || '--'}
                <span class={props.bem('metricValue', { abnormal: props.systolicStatus === 'high' || props.systolicStatus === 'low' })}>
                    {props.leftValue || '--'}
                </span>
                <span class={props.bem('metricDivider')}>/</span>
                <span class={props.bem('metricValue', { abnormal: props.diastolicStatus === 'high' || props.diastolicStatus === 'low' })}>
                    {props.rightValue || '--'}
                </span>
                <small>{props.unit}</small>
            </strong>
        </div>
        <p class={props.bem('summaryCardText')}>{props.descriptionText}</p>
    </div>
)

export default DoubleMetricSummaryCard
