import type { DietGuideData } from '../utils'
import imageDoctorAvatar from '@src/assets/svg/avatar-doctor.svg'

interface HealthGuidePanelProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    guide: DietGuideData
}

export const HealthGuidePanel = (props: HealthGuidePanelProps) => (
    <section class={props.bem('panelCard')}>
        <div class={props.bem('panelHeader')}>
            <span class={props.bem('panelTitle', { guide: true })}>健康指导</span>
            {props.guide.timeText ? <span class={props.bem('panelTime')}>{props.guide.timeText}</span> : null}
        </div>
        <div class={props.bem('guideIntro')}>
            <img class={props.bem('guideAvatar')} src={imageDoctorAvatar} alt="医生头像" />
            <div class={props.bem('guideMeta')}>
                {props.guide.author ? <div class={props.bem('guideAuthor')}>{props.guide.author}</div> : null}
                {props.guide.organization ? <div class={props.bem('guideOrg')}>{props.guide.organization}</div> : null}
            </div>
        </div>
        <div class={props.bem('guideContent')}>
            {
                props.guide.content.split('\n').filter(Boolean).map((paragraph, index) => (
                    <p class={props.bem('guideParagraph')} key={`${paragraph}-${index}`}>{paragraph}</p>
                ))
            }
        </div>
    </section>
)

export default HealthGuidePanel
