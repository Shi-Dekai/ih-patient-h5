import type { NutritionSummary } from '../utils'

interface NutritionSummaryCardProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    summary: NutritionSummary
    onTipClick: () => void
    showTip: boolean
}

const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))

export const NutritionSummaryCard = (props: NutritionSummaryCardProps) => {
    const progress = clamp(props.summary.targetKcal ? props.summary.actualKcal / props.summary.targetKcal : 0)
    const angle = Math.PI - progress * Math.PI
    const centerX = 134
    const centerY = 146
    const radius = 102
    const dotX = centerX + radius * Math.cos(angle)
    const dotY = centerY - radius * Math.sin(angle)

    return (
        <section class={props.bem('summaryCard')}>
            <div class={props.bem('summaryHeader')}>
                <span class={props.bem('summaryTitle')}>全天宏量营养素摄入情况</span>
                {
                    props.showTip
                        ? <button class={props.bem('summaryTip')} type="button" onClick={props.onTipClick}>摄入量都是0?</button>
                        : null
                }
            </div>
            <div class={props.bem('summaryBody')}>
                <div class={props.bem('summaryKcal')}>
                    <span class={props.bem('summaryKcalLabel')}>目标值</span>
                    <span class={props.bem('summaryKcalValue')}>
                        { props.summary.targetKcal }
                        <small>kcal</small>
                    </span>
                </div>

                <div class={props.bem('summaryGauge')}>
                    <svg class={props.bem('summaryGaugeSvg')} viewBox="0 0 268 182" aria-hidden="true">
                        <defs>
                            <linearGradient id="diet-summary-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stop-color="#8F9BFF" />
                                <stop offset="100%" stop-color="#4B44FF" />
                            </linearGradient>
                            <radialGradient id="diet-summary-fill" cx="50%" cy="68%" r="62%">
                                <stop offset="0%" stop-color="rgb(110 123 255 / 22%)" />
                                <stop offset="65%" stop-color="rgb(110 123 255 / 8%)" />
                                <stop offset="100%" stop-color="rgb(110 123 255 / 0%)" />
                            </radialGradient>
                            <radialGradient id="diet-summary-glow" cx="50%" cy="45%" r="72%">
                                <stop offset="0%" stop-color="rgb(96 85 255 / 28%)" />
                                <stop offset="100%" stop-color="rgb(96 85 255 / 0%)" />
                            </radialGradient>
                        </defs>
                        <path
                            class={props.bem('summaryGaugeFill')}
                            d="M 32 146 A 102 102 0 0 1 236 146 L 134 146 Z"
                        />
                        <path
                            class={props.bem('summaryGaugeTrack')}
                            d="M 32 146 A 102 102 0 0 1 236 146"
                            pathLength={100}
                        />
                        <path
                            class={props.bem('summaryGaugeProgress')}
                            d="M 32 146 A 102 102 0 0 1 236 146"
                            pathLength={100}
                            style={{ strokeDasharray: `${progress * 100} 100` }}
                        />
                        <circle class={props.bem('summaryGaugeHalo')} cx={dotX} cy={dotY} r="12" />
                        <circle class={props.bem('summaryGaugeDot')} cx={dotX} cy={dotY} r="6" />
                        <path class={props.bem('summaryGaugeGlow')} d="M 78 146 A 56 56 0 0 1 190 146" />
                    </svg>
                    <div class={props.bem('summaryGaugeValue')}>{props.summary.remainingKcal}</div>
                </div>

                <div class={props.bem('summaryKcal', { actual: true })}>
                    <span class={props.bem('summaryKcalLabel')}>已摄入</span>
                    <span class={props.bem('summaryKcalValue')}>
                        { props.summary.actualKcal }
                        <small>kcal</small>
                    </span>
                </div>
            </div>

            <div class={props.bem('macroList')}>
                {
                    props.summary.macros.map(item => (
                        <div class={props.bem('macroItem')} key={item.title}>
                            <div class={props.bem('macroTitle')}>{item.title}</div>
                            <div class={props.bem('macroTrack')}>
                                <span
                                    class={props.bem('macroProgress')}
                                    style={{
                                        width: `${clamp(item.target ? item.intake / item.target : 0) * 100}%`,
                                        background: item.color,
                                    }}
                                />
                            </div>
                            <div class={props.bem('macroValue')}>
                                {item.intake}
                                g/
                                {item.target}
                                g
                            </div>
                        </div>
                    ))
                }
            </div>
        </section>
    )
}

export default NutritionSummaryCard
