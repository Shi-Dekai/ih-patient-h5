import type { BemFn, FoodSelectOption } from '../types'
import ingredientDefault from '@src/assets/task/ingredient-default.png'
import { GpmPopup } from '@src/components/UI'

interface FoodSelectPopupProps {
    bem: BemFn
    show: boolean
    isEditing: boolean
    keyword: string
    ingredientLoading: boolean
    options: FoodSelectOption[]
    pendingFoodValues: string[]
    canConfirm: boolean
    onClose: () => void
    onKeywordChange: (value: string) => void
    onSelect: (value: string) => void
    onConfirm: () => void
}

export const FoodSelectPopup = (props: FoodSelectPopupProps) => (
    <GpmPopup show={props.show} position="bottom" round onUpdate:show={show => !show && props.onClose()}>
        <div class={props.bem('foodPopup')}>
            <div class={props.bem('foodPopupHeader')}>
                <span class={props.bem('foodPopupTitle')}>{props.isEditing ? '替换食谱' : '添加食谱'}</span>
                <button class={props.bem('foodPopupClose')} type="button" onClick={props.onClose}>×</button>
            </div>
            <div class={props.bem('foodSearchRow')}>
                <div class={props.bem('foodSearchBox')}>
                    <span class={props.bem('foodSearchIcon')}>⌕</span>
                    <input
                        class={props.bem('foodSearchInput')}
                        value={props.keyword}
                        placeholder="请输入食谱名称"
                        onInput={(event) => {
                            props.onKeywordChange((event.target as HTMLInputElement).value)
                        }}
                    />
                    {
                        props.keyword && (
                            <button class={props.bem('foodSearchClear')} type="button" onClick={() => props.onKeywordChange('')}>
                                ×
                            </button>
                        )
                    }
                </div>
                <button class={props.bem('foodSearchButton')} type="button">搜索</button>
            </div>
            <div class={props.bem('foodList')}>
                {
                    props.ingredientLoading && (
                        <div class={props.bem('foodEmpty')}>食谱加载中...</div>
                    )
                }
                {
                    !props.ingredientLoading && props.options.map((item) => {
                        const active = props.pendingFoodValues.includes(item.value)
                        return (
                            <button class={props.bem('foodOption', { active })} type="button" key={item.value} onClick={() => props.onSelect(item.value)}>
                                <div class={props.bem('foodOptionThumb', { placeholder: !item.image })}>
                                    {
                                        item.image
                                            ? <img class={props.bem('foodOptionImage')} src={item.image} alt={item.text} />
                                            : <img class={props.bem('foodOptionPlaceholder')} src={ingredientDefault} alt="默认食材图" />
                                    }
                                </div>
                                <div class={props.bem('foodOptionContent')}>
                                    <div class={props.bem('foodOptionTitle')}>{item.text}</div>
                                    <div class={props.bem('foodOptionDesc')}>{item.desc || '暂无营养说明'}</div>
                                </div>
                                <span class={props.bem('foodOptionRadio', { active })}>
                                    { active ? '✓' : '' }
                                </span>
                            </button>
                        )
                    })
                }
                {
                    !props.ingredientLoading && !props.options.length && (
                        <div class={props.bem('foodEmpty')}>暂无匹配食谱</div>
                    )
                }
            </div>
            <button class={props.bem('foodPopupConfirm', { disabled: !props.canConfirm })} type="button" onClick={props.onConfirm}>确认</button>
        </div>
    </GpmPopup>
)

export default FoodSelectPopup
