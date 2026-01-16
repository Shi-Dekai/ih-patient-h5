import { GpmTabbar } from '@gupo-mobile/ui'
import { defineComponent } from 'vue'

export const GlobalTabbar = defineComponent({
    name: 'GlobalTabbar',
    setup() {
        return () => (
            <GpmTabbar
                iconControlled={false}
                tabs={[
                    { name: 'Home', title: '首页' },
                    { name: 'HealthRemind', title: '消息' },
                ]}
            />
        )
    },
})

export default GlobalTabbar
