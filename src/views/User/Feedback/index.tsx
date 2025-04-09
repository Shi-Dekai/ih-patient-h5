import { GpmTab, GpmTabs } from '@src/components/UI'
import { UserFeedbackRecord } from '@src/views/User/Feedback/Tabs/Record'
import { UserFeedbackSubmit } from '@src/views/User/Feedback/Tabs/Submit'
import { defineComponent } from 'vue'
import './styles.scss'

export default defineComponent(
    () => {
        return () => (
            <div class="userFeedback">
                <GpmTabs sticky>
                    <GpmTab title="留言反馈">
                        <UserFeedbackSubmit />
                    </GpmTab>
                    <GpmTab title="反馈记录">
                        <UserFeedbackRecord />
                    </GpmTab>
                </GpmTabs>
            </div>
        )
    },
    { name: 'UserFeedback' },
)
