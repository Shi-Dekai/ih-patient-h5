import foodType01 from '@src/assets/task/food-type_01.png'
import foodType02 from '@src/assets/task/food-type_02.png'
import foodType03 from '@src/assets/task/food-type_03.png'
import foodType04 from '@src/assets/task/food-type_04.png'
import foodType05 from '@src/assets/task/food-type_05.png'

export interface RecommendFoodItem {
    category: string
    content: string
}

export const recommendFoodIconMap: Record<string, string> = {
    谷薯类: foodType01,
    主食类: foodType01,
    肉蛋奶类: foodType02,
    肉蛋类: foodType02,
    蔬菜类: foodType03,
    水果类: foodType04,
    豆制品: foodType05,
    坚果类: foodType05,
}

export const fallbackRecommendFoods: RecommendFoodItem[] = [
    {
        category: '主食类',
        content: '以红薯、土豆为例 80 克，若换成米饭、馒头约为 50 克，若换成面条约为 30 克。',
    },
    {
        category: '肉蛋类',
        content: '里脊肉约 110g，或五花肉 140g，或鱼肉 200g，或虾肉 180g，换成鸡蛋约 4 个。',
    },
]

const toArray = (value: unknown) => {
    if (Array.isArray(value))
        return value
    if (value == null)
        return []
    return [value]
}

export const normalizeRecommendFoods = (runtimeParams?: Record<string, any>) => {
    const source = [
        runtimeParams?.items,
        runtimeParams?.recommend_foods,
        runtimeParams?.recommend_food,
        runtimeParams?.recommend_ingredients,
        runtimeParams?.diet_recommend,
        runtimeParams?.food_recommend,
    ].find(value => Array.isArray(value))

    const normalized = toArray(source)
        .map((item: any) => ({
            category: `${item?.category || item?.type || item?.type_name || item?.food_type || item?.name || ''}`.trim(),
            content: `${item?.content || item?.notes || item?.desc || item?.description || item?.remark || item?.value || ''}`.trim(),
        }))
        .filter(item => item.category && item.content)

    return normalized
}

export const normalizeMealTime = (runtimeParams?: Record<string, any>) => {
    const source = [
        runtimeParams?.meal_time,
        runtimeParams?.diet_time,
        runtimeParams?.suggest_time,
        runtimeParams?.recommend_time,
        runtimeParams?.breakfast_time,
        runtimeParams?.lunch_time,
        runtimeParams?.dinner_time,
        runtimeParams?.eat_time,
    ].find(value => value !== undefined && value !== null && `${value}`.trim())

    if (!source)
        return '08:00'

    const text = `${source}`.trim()
    const match = text.match(/(\d{1,2}):(\d{2})/)
    if (!match)
        return text

    return `${match[1].padStart(2, '0')}:${match[2]}`
}
