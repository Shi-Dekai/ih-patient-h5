import type { ExtractPublicPropTypes } from 'vue'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const componentProps = {
    name: String,
    title: String,
    content: String,
    isRead: Boolean,
    isFinish: Boolean,
    type: String,
    time: String,
    buttons: Array,
    noticeId: String,
    click: Object,
    onButtonClick: Function,
    onClick: Function,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps, { slots }) => {
        return () => (
            <div class="remindCard" onClick={() => props.onClick?.(props)}>
                { props.isFinish && <IconCustom class="finishedTag" icon="finished" /> }
                <div class="remindCard-header">
                    <p>
                        { props.type }
                        { !props.isRead && <em>新</em> }
                    </p>
                    <span>{ props.time }</span>
                </div>
                <div class="remindCard-content">
                    { props.title && <em class="remindCard-content-title">{ props.title }</em> }
                    { props.content && <p class="remindCard-content-subtitle">{ props.content }</p> }
                    <div class="remindCard-slots">
                        { slots.default?.() }
                    </div>
                </div>
                { props.buttons?.map((item: any, index) => (
                    <div key={index} class="remindCard-footer" onClick={() => props.onButtonClick?.(item, props)}>
                        <p>{ item.button_title || '查看详情' }</p>
                        <IconCustom icon="right" />
                    </div>
                )) }
            </div>
        )
    },
    { name: 'RemindCard', props: componentProps },
)
