import type { ExtractPublicPropTypes } from 'vue'
import { commonRequest } from '@/api/modules/auth'
import { getRealData, handleButtonClick } from '@/utils/config'
import RemindCard from '@/views/HealthRemind/components/RemindCard'
import { getHealthyRemindList } from '@/views/HealthRemind/server'
import { GpmDataList } from '@gupo-mobile/ui'
import { defineComponent } from 'vue'
import './styles.scss'

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const handleCardClick = (data: any) => {
            if (data.click.trigger) {
                data.isRead = true
                if (data.click.type === 'api') {
                    commonRequest(data.click.request)
                }
            }
        }

        return () => (
            <section class="healthRemind">
                <div class="healthRemind-list">
                    <GpmDataList
                        request={getHealthyRemindList}
                        listItem={({ item }) => (
                            <RemindCard
                                {...getRealData(item)}
                                onButtonClick={handleButtonClick}
                                onClick={handleCardClick}
                            />
                        )}
                    />
                </div>
            </section>
        )
    },
    { name: 'HealthRemind', props: componentProps },
)
