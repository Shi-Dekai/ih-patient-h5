import type { ExtractPublicPropTypes, PropType } from 'vue'
import { GpmIcon, GpmPopup } from '@src/components/UI'
import { createNamespace } from '@src/utils/create'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('diseaseSwitchPopup')

export const diseaseOptions = [
    { name: '糖尿病-测试', code: 'DM', sceneCode: 'SLOW_DM' },
    { name: '肺癌-淳安,长兴', code: 'LUNG', sceneCode: 'LUNGCANCER' },
    { name: '转诊-延安', code: 'YANAN', sceneCode: 'REFERRAL' },
    { name: '肾病-淳安', code: 'CKD', sceneCode: 'SLOW_CKD' },
    { name: '慢病-演示', code: 'CHRONIC', sceneCode: 'CHRONIC_ALL' },
    { name: '慢阻肺-演示', code: 'COPD', sceneCode: 'SLOW_COPD' },
] as const

export type DiseaseOption = (typeof diseaseOptions)[number]

const componentProps = {
    show: Boolean,
    currentCode: String,
    currentSceneCode: String,
    options: {
        type: Array as PropType<readonly DiseaseOption[]>,
        default: () => diseaseOptions,
    },
    onClose: Function as PropType<() => void>,
    onSwitch: Function as PropType<(item: DiseaseOption) => void>,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const DiseaseSwitchPopup = defineComponent(
    (props: ComponentProps) => {
        const isCurrent = (item: DiseaseOption) => item.code === props.currentCode && item.sceneCode === props.currentSceneCode

        return () => (
            <GpmPopup round position="bottom" show={props.show} onUpdate:show={value => !value && props.onClose?.()}>
                <div class={bem()}>
                    <div class={bem('header')}>
                        <div class={bem('copy')}>
                            <h3>您可切换查看被纳管的不同病种</h3>
                            <p>切换病种后，您的信息将同步变更为新病种专属内容</p>
                        </div>
                        <button class={bem('close')} type="button" onClick={() => props.onClose?.()}>
                            <GpmIcon name="cross" />
                        </button>
                    </div>
                    <div class={bem('list')}>
                        {props.options.map(item => (
                            <div class={bem('item')} key={`${item.code}-${item.sceneCode}`}>
                                <span class={bem('label')}>{item.name}</span>
                                {
                                    isCurrent(item)
                                        ? <strong class={bem('current')}>当前病种</strong>
                                        : (
                                                <button class={bem('action')} type="button" onClick={() => props.onSwitch?.(item)}>
                                                    切换
                                                </button>
                                            )
                                }
                            </div>
                        ))}
                    </div>
                </div>
            </GpmPopup>
        )
    },
    { name, props: componentProps },
)

export default DiseaseSwitchPopup
