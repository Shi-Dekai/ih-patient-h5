import type { BemFn } from '../types'
import { IconCustom } from 'gupo-icons-vue3'

interface DietFooterProps {
    bem: BemFn
    measureTime: string
    onOpenTimePicker: () => void
    onSubmit: () => void
}

export const DietFooter = (props: DietFooterProps) => (
    <div class={props.bem('footer')}>
        <div class={props.bem('footerInner')}>
            <button class={props.bem('timeButton')} type="button" onClick={props.onOpenTimePicker}>
                <div class={props.bem('timeButtonContent')}>
                    <IconCustom icon="task/blood-time" style="margin-right: 8px" size={19} />
                    <span>{props.measureTime}</span>
                </div>
                <span class={props.bem('timeButtonArrow')} />
            </button>
            <button class={props.bem('submitButton')} type="button" onClick={props.onSubmit}>提交</button>
        </div>
    </div>
)

export default DietFooter
