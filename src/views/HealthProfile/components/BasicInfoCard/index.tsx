import type { ExtractPublicPropTypes, PropType } from 'vue'
import { calculateTrend } from '@src/views/HealthProfile/utils.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const componentProps = {
    compared: {
        type: Boolean,
        default: false,
    },
    info: {
        type: Array as PropType<{ label: string, icon: string, currentValue?: string | string[], lastValue?: string | string[], unit?: string, tag?: string, hideComparedIcon?: boolean }[]>,
        default: () => [],
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const BasicInfoCard = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <section class="basicInfoCard">
                {props.info?.map((item) => {
                    const currentValue = typeof item.currentValue === 'string' ? item.currentValue : (item.currentValue?.[1] || '')
                    const currentValueDes = typeof item.currentValue === 'string' ? '' : (item.currentValue?.[0] || '')
                    const lastValue = typeof item.lastValue === 'string' ? item.lastValue : (item.lastValue?.[1] || '')
                    const lastValueDes = typeof item.lastValue === 'string' ? '' : (item.lastValue?.[0] || '')
                    return (
                        <div key={item.label} class="basicInfoCard-row">
                            <div class="basicInfoCard-row-top">
                                <div class="basicInfoCard-row-left">
                                    <IconCustom icon={item.icon} class="basicInfoCard-row-left-icon" />
                                    <div class="basicInfoCard-row-left-label">{item.label}</div>
                                    {!!item.tag && item.tag !== '--' && <div class="basicInfoCard-row-left-tag">{item.tag}</div>}
                                </div>
                                <div class="basicInfoCard-row-right">
                                    <div class="basicInfoCard-row-right-current">
                                        {props.compared && !item.hideComparedIcon && calculateTrend(lastValue, currentValue) && (
                                            <IconCustom
                                                icon={calculateTrend(lastValue, currentValue)}
                                                color={calculateTrend(lastValue, currentValue) === 'fall' ? '#4E4EFE' : 'red'}
                                            />
                                        )}
                                        <div class="right-value">
                                            {currentValueDes}
                                            {' '}
                                            {currentValue}
                                        </div>
                                        {item.unit && <div class="right-unit">{item.unit}</div>}
                                    </div>
                                </div>
                            </div>
                            {props.compared && (
                                <div class="basicInfoCard-row-bottom">
                                    <div class="basicInfoCard-row-bottom-item">
                                        <div class="right-value">
                                            {lastValueDes}
                                            {' '}
                                            {lastValue}
                                        </div>
                                        <div class="right-unit">{item.unit}</div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )
                })}
            </section>
        )
    },
    { name: 'BasicInfoCard', props: componentProps },
)
