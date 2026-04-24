import type {
    DiseaseRiskAssessmentItem,
    DiseaseRiskLevel,
} from '@src/views/User/DiseaseRiskAssessment/server.ts'
import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GpmButton, GpmDatePicker, GpmIcon } from '@src/components/UI'
import { usePopup } from '@src/hooks/usePopup'
import { createNamespace } from '@src/utils/create.ts'
import { dayjs } from '@src/utils/time.ts'
import { showToast } from '@src/utils/toast.ts'
import {
    getDiseaseRiskAssessmentList,
    RISK_LEVEL_OPTIONS,
} from '@src/views/User/DiseaseRiskAssessment/server.ts'
import { computed, defineComponent, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserDiseaseRiskAssessment')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserDiseaseRiskAssessment = defineComponent(
    (props: ComponentProps) => {
        const { Popup: LevelPopup, showPopup: showLevelPopup, closePopup: closeLevelPopup } = usePopup()
        const { Popup: DatePopup, showPopup: showDatePopup, closePopup: closeDatePopup } = usePopup()

        const level = ref<DiseaseRiskLevel | ''>('')
        const selectedDate = ref('')

        const now = dayjs()
        const datePickerValue = ref([now.year(), now.month() + 1, now.date()])

        const levelText = computed(
            () => RISK_LEVEL_OPTIONS.find(option => option.value === level.value)?.label || '全部',
        )
        const dateText = computed(() => selectedDate.value || '选择时间')

        const listKey = computed(() => `${level.value}-${selectedDate.value}`)

        const handleSelectLevel = (nextLevel: DiseaseRiskLevel | '') => {
            level.value = nextLevel
            closeLevelPopup()
        }

        const handleConfirmDate = () => {
            const [year, month, day] = datePickerValue.value
            selectedDate.value = dayjs(`${year}-${month}-${day}`).format('YYYY-MM-DD')
            closeDatePopup()
        }

        const handleResetDate = () => {
            selectedDate.value = ''
            const current = dayjs()
            datePickerValue.value = [current.year(), current.month() + 1, current.date()]
            closeDatePopup()
        }

        const handleDetail = (item: DiseaseRiskAssessmentItem) => {
            showToast(`查看详情（${item.title}）功能待接入`)
        }

        return () => (
            <div class={bem()}>
                <div class={bem('filters')}>
                    <button class={bem('filters-item')} onClick={showLevelPopup}>
                        <span class={bem('filters-item-name')}>{levelText.value}</span>
                        <GpmIcon name="arrow-down" size="12" class={bem('filters-item-icon')} />
                    </button>
                    <button class={bem('filters-item')} onClick={showDatePopup}>
                        <span class={bem('filters-item-name')}>{dateText.value}</span>
                        <GpmIcon name="arrow-down" size="12" class={bem('filters-item-icon')} />
                    </button>
                </div>

                <div class={bem('list')}>
                    <GpmDataList
                        key={listKey.value}
                        definiteHeight
                        request={getDiseaseRiskAssessmentList}
                        requestParams={{
                            risk_level: level.value,
                            assess_date: selectedDate.value,
                        }}
                        listItem={({ item }) => (
                            <div class={bem('card')}>
                                <div class={bem('card-header')}>
                                    <h3 class={bem('card-title')}>{item.title}</h3>
                                    <span class={bem('card-tag', item.level)}>{item.levelText}</span>
                                </div>
                                <div class={bem('card-body')}>
                                    <span class={bem('card-label')}>评估时间：</span>
                                    <span class={bem('card-time')}>{item.assessTime}</span>
                                </div>
                                <div class={bem('card-footer')}>
                                    <GpmButton plain type="primary" class={bem('card-button')} onClick={() => handleDetail(item)}>
                                        查看详情
                                    </GpmButton>
                                </div>
                            </div>
                        )}
                    />
                </div>

                <LevelPopup position="bottom" round>
                    <div class={bem('popup')}>
                        <div class={bem('popup-title')}>风险等级</div>
                        <div class={bem('popup-levels')}>
                            {RISK_LEVEL_OPTIONS.map(option => (
                                <button
                                    key={option.label}
                                    class={bem('popup-level', { active: option.value === level.value })}
                                    onClick={() => handleSelectLevel(option.value)}
                                >
                                    {option.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </LevelPopup>

                <DatePopup position="bottom" round>
                    <div class={bem('popup')}>
                        <div class={bem('popup-title')}>选择时间</div>
                        <GpmDatePicker v-model={datePickerValue.value} />
                        <div class={bem('popup-actions')}>
                            <GpmButton plain onClick={handleResetDate}>清空</GpmButton>
                            <GpmButton type="primary" onClick={handleConfirmDate}>确定</GpmButton>
                        </div>
                    </div>
                </DatePopup>
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserDiseaseRiskAssessment
