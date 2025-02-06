import { GpmTabbar } from '@gupo-mobile/ui'
import { defineComponent } from 'vue'

export default defineComponent({
    name: 'GlobalTabbar',
    setup() {
        return () => (
            <GpmTabbar
                iconControlled={false}
                tabs={[
                    { name: 'Home', title: '首页' },
                    { name: 'User', title: '我的' },
                ]}
            />
        )
    },
})
