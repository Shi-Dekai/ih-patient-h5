import type { BemFn } from '../types'
import { recommendFoodIconMap } from '../recommend'

interface RecommendSectionProps {
    bem: BemFn
    foods: Array<{
        category: string
        content: string
    }>
    onViewDetail: () => void
}

export const RecommendSection = (props: RecommendSectionProps) => (
    <section class={props.bem('recommendCard')}>
        <div class={props.bem('recommendHeader')}>
            <span class={props.bem('recommendTitle')}>推荐食材</span>
            <button class={props.bem('recommendLink')} type="button" onClick={props.onViewDetail}>
                <span>详情</span>
                <span class={props.bem('recommendLinkArrow')} />
            </button>
        </div>
        <div class={props.bem('recommendBody')}>
            {
                props.foods.map((item, index) => (
                    <div class={props.bem('recommendItem')} key={`${item.category}-${index}`}>
                        <div class={props.bem('recommendItemTop')}>
                            <img class={props.bem('recommendIcon')} src={recommendFoodIconMap[item.category] || recommendFoodIconMap['主食类']} alt={item.category} />
                            <span class={props.bem('recommendItemTitle')}>{item.category}</span>
                        </div>
                        <p class={props.bem('recommendItemText')}>{item.content}</p>
                    </div>
                ))
            }
        </div>
    </section>
)

export default RecommendSection
