import type {
    ComponentOption,
} from '@src/views/User/DiseaseRiskAssessment/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GpmButton, GpmDatePicker, GpmIcon } from '@src/components/UI'
import { usePopup } from '@src/hooks/usePopup'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { dayjs } from '@src/utils/time.ts'
import { evaluationListDisease, getListByDiseaseNo } from '@src/views/User/DiseaseRiskAssessment/server.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserDiseaseRiskAssessment')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>
type RiskLevelType = 'low' | 'medium' | 'high'

const riskLevelMap: Record<RiskLevelType, { label: string, keywords: string[] }> = {
    low: { label: '低危', keywords: ['低危', '低风险', 'low'] },
    medium: { label: '中危', keywords: ['中危', '中风险', 'medium', 'middle'] },
    high: { label: '高危', keywords: ['高危', '高风险', 'high'] },
}

const getRiskLevel = (evalResult: string) => {
    const riskText = evalResult.toLowerCase()

    return (Object.entries(riskLevelMap) as [RiskLevelType, { label: string, keywords: string[] }][]).find(([, config]) =>
        config.keywords.some(keyword => riskText.includes(keyword)),
    )
}

export const UserDiseaseRiskAssessment = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        const { Popup: TypePopup, showPopup: showTypePopup, closePopup: closeTypePopup } = usePopup()
        const { Popup: StartDatePopup, showPopup: showStartDatePopup, closePopup: closeStartDatePopup } = usePopup()
        const { Popup: EndDatePopup, showPopup: showEndDatePopup, closePopup: closeEndDatePopup } = usePopup()

        const selectedType = ref<string | number | null>(null)
        const startDate = ref('')
        const endDate = ref('')

        const now = dayjs()
        const startDatePickerValue = ref([now.year(), now.month() + 1, now.date()])
        const endDatePickerValue = ref([now.year(), now.month() + 1, now.date()])

        const assessmentTypeOptions = ref<ComponentOption[]>([{ label: '全部', value: 0 }])

        onMounted(async () => {
            const { data } = await getListByDiseaseNo({ com_kind: 1, com_status: 1, com_type: 202 })
            const componentList = Array.isArray(data) ? data : data?.data

            if (Array.isArray(componentList)) {
                const options = componentList.map(v => ({
                    label: v.com_name,
                    value: v.component_id,
                }))
                assessmentTypeOptions.value = [{ label: '全部', value: 0 }, ...options]
            }
        })

        const typeText = computed(
            () => assessmentTypeOptions.value.find(option => option.value === selectedType.value)?.label || '全部',
        )

        const startDateText = computed(() => startDate.value || '开始时间')
        const endDateText = computed(() => endDate.value || '结束时间')

        const projectId = computed(() => storeUser.manageInfo.project_id)
        const userProjectId = computed(() => storeUser.manageInfo.user_project_id)
        const listKey = computed(() =>
            `${selectedType.value}-${startDate.value}-${endDate.value}-${projectId.value}-${userProjectId.value}`,
        )

        const handleSelectType = (type: string | number) => {
            selectedType.value = type === 0 ? null : type
            closeTypePopup()
        }

        const handleConfirmStartDate = () => {
            const [year, month, day] = startDatePickerValue.value
            startDate.value = dayjs(`${year}-${month}-${day}`).format('YYYY-MM-DD')
            closeStartDatePopup()
        }

        const handleConfirmEndDate = () => {
            const [year, month, day] = endDatePickerValue.value
            endDate.value = dayjs(`${year}-${month}-${day}`).format('YYYY-MM-DD')
            closeEndDatePopup()
        }

        const handleResetStartDate = () => {
            startDate.value = ''
            closeStartDatePopup()
        }

        const handleResetEndDate = () => {
            endDate.value = ''
            closeEndDatePopup()
        }

        return () => (
            <div class={bem()}>
                <div class={bem('filters')}>
                    <button class={bem('filters-item')} onClick={showTypePopup}>
                        <span class={bem('filters-item-name')}>{typeText.value}</span>
                        <GpmIcon name="arrow-down" size="12" class={bem('filters-item-icon')} />
                    </button>
                    <button class={bem('filters-item')} onClick={showStartDatePopup}>
                        <span class={bem('filters-item-name')}>{startDateText.value}</span>
                        <GpmIcon name="arrow-down" size="12" class={bem('filters-item-icon')} />
                    </button>
                    <span style={{ lineHeight: '25px', color: '#666' }}>至</span>
                    <button class={bem('filters-item')} onClick={showEndDatePopup}>
                        <span class={bem('filters-item-name')}>{endDateText.value}</span>
                        <GpmIcon name="arrow-down" size="12" class={bem('filters-item-icon')} />
                    </button>
                </div>

                <div class={bem('list')}>
                    <GpmDataList
                        key={listKey.value}
                        definiteHeight
                        request={evaluationListDisease}
                        requestParams={{
                            component_id: selectedType.value,
                            start_date: startDate.value,
                            end_date: endDate.value,
                            project_id: projectId.value,
                            user_project_id: userProjectId.value,
                            status: 1,
                        }}
                        listItem={({ item }) => {
                            const riskLevel = getRiskLevel(item.eval_result)

                            return (
                                <div class={bem('card')}>
                                    <div class={bem('card-header')}>
                                        <h3 class={bem('card-title')}>{item.eval_name}</h3>
                                        {riskLevel && (
                                            <span class={bem('card-tag', { [riskLevel[0]]: true })}>
                                                {riskLevel[1].label}
                                            </span>
                                        )}
                                    </div>
                                    <div class={bem('card-body')}>
                                        <span class={bem('card-label')}>评估时间：</span>
                                        <span class={bem('card-time')}>{item.finish_time || '--'}</span>
                                    </div>
                                </div>
                            )
                        }}
                    />
                </div>

                <TypePopup position="bottom" round>
                    <div class={bem('popup')}>
                        <div class={bem('popup-title')}>评估项目类型</div>
                        <div class={bem('popup-levels')}>
                            {assessmentTypeOptions.value.map(option => (
                                <button
                                    key={option.value}
                                    class={bem('popup-level', { active: option.value === (selectedType.value || 0) })}
                                    onClick={() => handleSelectType(option.value)}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </TypePopup>

                <StartDatePopup position="bottom" round>
                    <div class={bem('popup')}>
                        <div class={bem('popup-title')}>选择开始时间</div>
                        <GpmDatePicker v-model={startDatePickerValue.value} />
                        <div class={bem('popup-actions')}>
                            <GpmButton plain onClick={handleResetStartDate}>清空</GpmButton>
                            <GpmButton type="primary" onClick={handleConfirmStartDate}>确定</GpmButton>
                        </div>
                    </div>
                </StartDatePopup>

                <EndDatePopup position="bottom" round>
                    <div class={bem('popup')}>
                        <div class={bem('popup-title')}>选择结束时间</div>
                        <GpmDatePicker v-model={endDatePickerValue.value} />
                        <div class={bem('popup-actions')}>
                            <GpmButton plain onClick={handleResetEndDate}>清空</GpmButton>
                            <GpmButton type="primary" onClick={handleConfirmEndDate}>确定</GpmButton>
                        </div>
                    </div>
                </EndDatePopup>
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserDiseaseRiskAssessment
