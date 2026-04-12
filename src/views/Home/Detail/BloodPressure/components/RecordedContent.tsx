import imageDoctorAvatar from '@src/assets/svg/avatar-doctor.svg'
import { IndicatorTrendsChart } from '@src/components/IndicatorTrendsChart/index.tsx'
import { getMetricTrendItems } from '@src/components/IndicatorTrendsChart/server.ts'
import { createNamespace } from '@src/utils/create.ts'
import { GUIDE_AUTHOR, GUIDE_ORGANIZATION, GUIDE_TEXT } from '../constants.ts'

const [, bem] = createNamespace('TaskDetailBloodPressure')

interface RecordedContentProps {
    systolicPressure: string
    diastolicPressure: string
    descriptionText: string
    dateRangeText: string
    guideTimeText: string
    requestParams: Record<string, any>
    onOpenRangePicker: () => void
}

export const RecordedContent = (props: RecordedContentProps) => (
    <>
        <div class={bem('summaryCard')}>
            <div class={bem('summaryCardHeader')}>
                <div class={bem('summaryCardTitle')}>
                    <span class={bem('summaryRequired')}>*</span>
                    <span>血压记录</span>
                    <span class={bem('recordInfo')}>i</span>
                </div>
                <strong class={bem('summaryCardValue')}>
                    {props.systolicPressure || '--'}
                    /
                    {props.diastolicPressure || '--'}
                    <small>mmHg</small>
                </strong>
            </div>
            <p class={bem('summaryCardText')}>{props.descriptionText}</p>
        </div>

        <div class={bem('chartCard')}>
            <div class={bem('chartHeader')}>
                <div class={bem('chartTitle')}>
                    <span>血压</span>
                    <small>mmHg</small>
                </div>
                <button class={bem('rangeButton')} type="button" onClick={props.onOpenRangePicker}>
                    <span>{props.dateRangeText}</span>
                    <span class={bem('rangeButtonArrow')} />
                </button>
            </div>
            <IndicatorTrendsChart
                group="血压"
                name={['收缩压', '舒张压']}
                type={['stlc_prs_rcd_stlc_prs', 'dtlc_prs_rcd_dtlc_prs']}
                request={getMetricTrendItems}
                requestParams={props.requestParams}
            />
        </div>

        <div class={bem('guideCard')}>
            <div class={bem('guideHeader')}>
                <span class={bem('guideTitle')}>健康指导</span>
                <span class={bem('guideTime')}>{props.guideTimeText}</span>
            </div>
            <div class={bem('guideBody')}>
                <img class={bem('guideAvatar')} src={imageDoctorAvatar} alt="医生头像" />
                <div class={bem('guideInfo')}>
                    <div class={bem('guideAuthor')}>{GUIDE_AUTHOR}</div>
                    <div class={bem('guideOrganization')}>{GUIDE_ORGANIZATION}</div>
                </div>
            </div>
            <div class={bem('guideText')}>{GUIDE_TEXT}</div>
        </div>
    </>
)

export default RecordedContent
