import { IconCustom } from 'gupo-icons-vue3'

interface DoubleMetricSummaryCardProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    title: string
    descriptionText: string
    leftValue: string
    rightValue: string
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
                /
                {props.rightValue || '--'}
                <small>{props.unit}</small>
            </strong>
        </div>
        <p class={props.bem('summaryCardText')}>{props.descriptionText}</p>
    </div>
)

export default DoubleMetricSummaryCard
