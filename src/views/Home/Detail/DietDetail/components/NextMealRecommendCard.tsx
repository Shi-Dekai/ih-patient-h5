import type { RecommendFoodItem } from '../../Diet/recommend'
import { recommendFoodIconMap } from '../../Diet/recommend'

interface NextMealRecommendCardProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    mealTime: string
    recommendFoods: RecommendFoodItem[]
    onOpenQuantityGuide: () => void
}

export const NextMealRecommendCard = (props: NextMealRecommendCardProps) => (
    <section class={props.bem('panelCard')}>
        <div class={props.bem('panelHeader')}>
            <span class={props.bem('panelTitle', { recommend: true })}>下一餐次推荐</span>
            <button class={props.bem('panelLink')} type="button" onClick={props.onOpenQuantityGuide}>
                <span>份量示意</span>
                <span class={props.bem('panelLinkArrow')} />
            </button>
        </div>

        <div class={props.bem('recommendTimeRow')}>
            <span class={props.bem('recommendTimeLabel')}>建议就餐时间：</span>
            <span class={props.bem('recommendTimeValue')}>{props.mealTime}</span>
        </div>

        <div class={props.bem('recommendList')}>
            {
                props.recommendFoods.map((item, index) => (
                    <div class={props.bem('recommendRow')} key={`${item.category}-${index}`}>
                        <div class={props.bem('recommendRowHead')}>
                            <img class={props.bem('recommendRowIcon')} src={recommendFoodIconMap[item.category] || recommendFoodIconMap['主食类']} alt={item.category} />
                            <span class={props.bem('recommendRowTitle')}>{item.category}</span>
                        </div>
                        <p class={props.bem('recommendRowText')}>{item.content}</p>
                    </div>
                ))
            }
        </div>
    </section>
)

export default NextMealRecommendCard
