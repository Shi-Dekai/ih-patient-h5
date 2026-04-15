import { IndicatorTrendsChart } from '@src/components/IndicatorTrendsChart/index.tsx'
import { getMetricTrendItems } from '@src/components/IndicatorTrendsChart/server.ts'

interface TrendAction {
    text: string
    onClick: () => void
}

interface TrendChartCardProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    title: string
    unit: string
    group: string
    names: string[]
    types: string[]
    requestParams: Record<string, any>
    actions: TrendAction[]
    stackedActions?: boolean
}

export const TrendChartCard = (props: TrendChartCardProps) => (
    <div class={props.bem('chartCard')}>
        <div class={props.bem('chartHeader', props.stackedActions ? { stack: true } : undefined)}>
            <div class={props.bem('chartTitle')}>
                <span>{props.title}</span>
                <small>{props.unit}</small>
            </div>
            <div class={props.stackedActions ? props.bem('chartActions') : undefined}>
                {
                    props.actions.map(action => (
                        <button class={props.bem(props.stackedActions ? 'filterButton' : 'rangeButton')} type="button" onClick={action.onClick}>
                            <span>{action.text}</span>
                            <span class={props.bem('rangeButtonArrow')} />
                        </button>
                    ))
                }
            </div>
        </div>
        <IndicatorTrendsChart
            group={props.group}
            name={props.names}
            type={props.types}
            request={getMetricTrendItems}
            requestParams={props.requestParams}
        />
    </div>
)

export default TrendChartCard
