import { GpmTabbar } from '@gupo-mobile/ui'
import { defineComponent } from 'vue'

export const GlobalTabbar = defineComponent({
    name: 'GlobalTabbar',
    setup() {
        return () => (
            <GpmTabbar
                iconControlled={false}
                tabs={[
                    { name: 'Home', title: '任务' },
                    { name: 'HealthRemind', title: '消息' },
                    // { name: 'User', title: '我的' },
                ]}
            />
        )
    },
})

export default GlobalTabbar
