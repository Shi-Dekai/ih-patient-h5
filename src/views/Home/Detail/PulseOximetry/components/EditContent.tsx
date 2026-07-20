import { createNamespace } from '@src/utils/create.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { NOTICE_LIST, RECORD_TITLE } from '../constants.ts'

const [, bem] = createNamespace('TaskDetailPulseOximetry')

interface EditContentProps {
    value: string
    taskName?: string
    taskRemark?: string
    onOpenEditPopup: () => void
}

export const EditContent = (props: EditContentProps) => (
    <>
        <div class={bem('recordCard')}>
            <div class={bem('recordIcon')}>
                <IconCustom icon="task/task-health-monitoring-spo-v1" size={40} />
            </div>
            <div class={bem('recordBody')}>
                <div class={bem('recordTitle')}>{props.taskName || RECORD_TITLE}</div>
                <div class={bem('recordDesc')}>{props.taskRemark || '睡前静息'}</div>
                {
                    props.value
                        ? (
                                <div class={bem('recordValue')}>
                                    {props.value}
                                    <span>%</span>
                                </div>
                            )
                        : null
                }
            </div>
            <button class={bem('recordButton')} type="button" onClick={props.onOpenEditPopup}>记录</button>
        </div>

        <div class={bem('noticeCard')}>
            <h3 class={bem('noticeTitle')}>注意事项</h3>
            <div class={bem('noticeList')}>
                {
                    NOTICE_LIST.map((item, index) => (
                        <div class={bem('noticeItem')} key={item.title}>
                            <span class={bem('noticeIndex')}>{index + 1}</span>
                            <div class={bem('noticeContent')}>
                                <div class={bem('noticeItemTitle')}>{item.title}</div>
                                <p>{item.content}</p>
                            </div>
                        </div>
                    ))
                }
            </div>
        </div>
    </>
)

export default EditContent
