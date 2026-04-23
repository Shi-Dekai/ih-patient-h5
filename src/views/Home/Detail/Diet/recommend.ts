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
        category: '\u4E3B\u98DF\u7C7B',
        content: '\u4EE5\u7EA2\u85AF\u3001\u571F\u8C46\u4E3A\u4F8B 80 \u514B\uFF0C\u82E5\u6362\u6210\u7C73\u996D\u3001\u9982\u5934\u7EA6\u4E3A 50 \u514B\uFF0C\u82E5\u6362\u6210\u9762\u6761\u7EA6\u4E3A 30 \u514B\u3002',
    },
    {
        category: '\u8089\u86CB\u7C7B',
        content: '\u91CC\u810A\u8089\u7EA6 110g\uFF0C\u6216\u4E94\u82B1\u8089 140g\uFF0C\u6216\u9C7C\u8089 200g\uFF0C\u6216\u867E\u8089 180g\uFF0C\u6362\u6210\u9E21\u86CB\u7EA6 4 \u4E2A\u3002',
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
