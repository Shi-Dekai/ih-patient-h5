import abnormalTips from '@src/assets/home/abnormal-tips.png'
import imageDoctorAvatar from '@src/assets/svg/avatar-doctor.svg'
import { IndicatorTrendsChart } from '@src/components/IndicatorTrendsChart/index.tsx'
import { getMetricTrendItems } from '@src/components/IndicatorTrendsChart/server.ts'
import { createNamespace } from '@src/utils/create.ts'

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
        <div class={bem('summaryCard')}>
            <div class={bem('summaryCardHeader')}>
                <div class={bem('summaryCardTitle')}>
                    <span class={bem('summaryRequired')}>*</span>
                    <span>{props.recordTitle}</span>
                    <span class={bem('recordInfo')}>i</span>
                </div>
                <strong class={bem('summaryCardValue')}>
                    <span class={bem('metricValue', { abnormal: props.metricStatus === 'high' || props.metricStatus === 'low' })}>
                        {props.bloodGlucose || '--'}
                    </span>
                    <small>mmol/L</small>
                </strong>
            </div>
            <p class={bem('summaryCardText')}>{props.descriptionText}</p>
        </div>

        <div class={bem('chartCard')}>
            <div class={bem('chartHeader', { stack: true })}>
                <div class={bem('chartTitle')}>
                    <span>血糖趋势变化</span>
                    <small>mmol/L</small>
                </div>
                <div class={bem('chartActions')}>
                    <button class={bem('filterButton')} type="button" onClick={props.onOpenRangePicker}>
                        <span>{props.dateRangeText}</span>
                        <span class={bem('rangeButtonArrow')} />
                    </button>
                    <button class={bem('filterButton')} type="button" onClick={props.onOpenTypePicker}>
                        <span>{props.typeFilterText}</span>
                        <span class={bem('rangeButtonArrow')} />
                    </button>
                </div>
            </div>
            <IndicatorTrendsChart
                group="血糖"
                name={props.chartNames}
                type={props.chartTypes}
                request={getMetricTrendItems}
                requestParams={props.requestParams}
            />
        </div>

        {
            props.showGuide && (
                <div class={bem('guideCard')}>
                    <div class={bem('guideHeader')}>
                        <span class={bem('guideTitle')}>健康指导</span>
                        {props.guideTimeText ? <span class={bem('guideTime')}>{props.guideTimeText}</span> : null}
                    </div>
                    <div class={bem('guideBody')}>
                        <img class={bem('guideAvatar')} src={imageDoctorAvatar} alt="医生头像" />
                        <div class={bem('guideInfo')}>
                            <div class={bem('guideAuthor')}>{props.guideAuthor || '个案管理师'}</div>
                        </div>
                    </div>
                    <div class={bem('guideText')}>{props.guideText || '-'}</div>
                </div>
            )
        }
    </>
)

export default RecordedContent
