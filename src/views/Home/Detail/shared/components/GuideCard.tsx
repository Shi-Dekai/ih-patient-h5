import imageDoctorAvatar from '@src/assets/svg/avatar-doctor.svg'

interface GuideCardProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    guideTimeText?: string
    guideAuthor?: string
    guideText?: string
}

export const GuideCard = (props: GuideCardProps) => (
    <div class={props.bem('guideCard')}>
        <div class={props.bem('guideHeader')}>
            <span class={props.bem('guideTitle')}>健康指导</span>
            {props.guideTimeText ? <span class={props.bem('guideTime')}>{props.guideTimeText}</span> : null}
        </div>
        <div class={props.bem('guideBody')}>
            <img class={props.bem('guideAvatar')} src={imageDoctorAvatar} alt="医生头像" />
            <div class={props.bem('guideInfo')}>
                <div class={props.bem('guideAuthor')}>{props.guideAuthor || '个案管理师'}</div>
            </div>
        </div>
        <div class={props.bem('guideText')}>{props.guideText || '-'}</div>
    </div>
)

export default GuideCard
