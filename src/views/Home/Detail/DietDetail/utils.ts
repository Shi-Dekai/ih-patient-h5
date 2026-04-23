import type { RecommendFoodItem } from '../Diet/recommend'
import ingredientDefault from '@src/assets/task/ingredient-default.png'
import { dayjs } from '@src/utils/time.ts'
import { normalizeMealTime, normalizeRecommendFoods } from '../Diet/recommend'

export interface NutritionMacroItem {
    title: string
    intake: number
    target: number
    color: string
}

export interface NutritionSummary {
    targetKcal: number
    actualKcal: number
    remainingKcal: number
    macros: NutritionMacroItem[]
}

export interface DietFoodItem {
    title: string
    amountText: string
    desc: string
    image: string
}

export interface DietRecordData {
    foods: DietFoodItem[]
    description: string
    images: string[]
    punchTime: string
}

export interface DietGuideData {
    timeText: string
    author: string
    organization: string
    content: string
}

export interface DietDetailPageData {
    summary: NutritionSummary
    record: DietRecordData
    guide: DietGuideData
    recommendFoods: RecommendFoodItem[]
    mealTime: string
}

export interface DietNutritionResponseData {
    target_calorie?: number | string
    target_fat?: number | string
    target_protein?: number | string
    target_carbohydrate?: number | string
    actual_calorie?: number | string
    actual_fat?: number | string
    actual_protein?: number | string
    actual_carbohydrate?: number | string
}

export interface NextMealResponseData {
    time?: string
    resource_data?: {
        time?: string
        items?: Array<{
            type?: string
            notes?: string
            type_name?: string
            content?: string
        }>
    }
}

const toArray = <T = any>(value: unknown): T[] => {
    if (Array.isArray(value))
        return value as T[]
    if (value == null)
        return []
    return [value as T]
}

const getByPath = (source: Record<string, any> | null | undefined, path: string) =>
    path.split('.').reduce<any>((result, key) => (result == null ? undefined : result[key]), source)

const hasValue = (value: unknown) => value !== undefined && value !== null && `${value}`.trim() !== ''

const pickValue = (sources: Array<Record<string, any> | null | undefined>, paths: string[]) => {
    for (const source of sources) {
        for (const path of paths) {
            const value = getByPath(source, path)
            if (hasValue(value))
                return value
        }
    }
    return undefined
}

const toNumber = (value: unknown) => {
    if (typeof value === 'number' && Number.isFinite(value))
        return value
    const match = `${value ?? ''}`.match(/-?\d+(?:\.\d+)?/)
    return match ? Number(match[0]) : undefined
}

const formatDecimal = (value: number) => {
    const fixed = Number(value.toFixed(1))
    return Number.isInteger(fixed) ? `${fixed}`.replace(/\.0$/, '') : `${fixed}`
}

const createMacro = (
    title: string,
    color: string,
    intake: number | undefined,
    target: number | undefined,
): NutritionMacroItem => ({
    title,
    color,
    intake: intake ?? 0,
    target: target ?? 0,
})

const normalizeSummary = (summaryData?: DietNutritionResponseData | null): NutritionSummary => {
    const sources = [summaryData]

    const targetKcal = toNumber(pickValue(sources, ['target_calorie', 'target_kcal', 'target_calories', 'target_energy']))
    const actualKcal = toNumber(pickValue(sources, ['actual_calorie', 'actual_kcal', 'intake_kcal', 'consumed_kcal', 'diet_kcal', 'energy_kcal']))
    const remainingRaw = toNumber(pickValue(sources, ['remaining_kcal', 'rest_kcal', 'balance_kcal']))

    const carbIntake = toNumber(pickValue(sources, ['actual_carbohydrate', 'carbohydrate_intake', 'carb_intake']))
    const carbTarget = toNumber(pickValue(sources, ['target_carbohydrate', 'carbohydrate_target', 'carb_target']))
    const proteinIntake = toNumber(pickValue(sources, ['actual_protein', 'protein_intake']))
    const proteinTarget = toNumber(pickValue(sources, ['target_protein', 'protein_target']))
    const fatIntake = toNumber(pickValue(sources, ['actual_fat', 'fat_intake']))
    const fatTarget = toNumber(pickValue(sources, ['target_fat', 'fat_target']))

    const normalizedTargetKcal = targetKcal ?? 0
    const normalizedActualKcal = actualKcal ?? 0
    const normalizedRemainingKcal = remainingRaw ?? Math.max(normalizedTargetKcal - normalizedActualKcal, 0)

    return {
        targetKcal: normalizedTargetKcal,
        actualKcal: normalizedActualKcal,
        remainingKcal: normalizedRemainingKcal,
        macros: [
            createMacro('碳水化合物', '#6A63FF', carbIntake, carbTarget),
            createMacro('蛋白质', '#FFB69A', proteinIntake, proteinTarget),
            createMacro('脂肪', '#FFD84F', fatIntake, fatTarget),
        ],
    }
}

const buildAmountText = (item: Record<string, any>, index = 0) => {
    const quantity = pickValue([item], ['amount_text', 'portion_text', 'quantity_text'])
    if (quantity)
        return `${quantity}`.trim()

    const count = pickValue([item], ['count', 'quantity', 'amount', 'num'])
    const unit = pickValue([item], ['unit', 'food_recipes_unit', 'portion_unit', 'count_unit'])
    if (hasValue(count) || hasValue(unit))
        return `x${count ?? ''}${unit ?? ''}`.trim()

    return ''
}

const buildFoodDesc = (item: Record<string, any>) => {
    const kcal = toNumber(pickValue([item], ['kcal', 'energy', 'calorie', 'food_recipes_calorie', 'energy_kcal']))
    if (kcal !== undefined) {
        const foodUnit = `${pickValue([item], ['unit', 'food_recipes_unit', 'portion_unit', 'count_unit']) || ''}`.trim()
        const unit = `${pickValue([item], ['desc_prefix', 'energy_prefix']) || (foodUnit ? `每${foodUnit}` : '每份')}`.trim()
        return `${unit}${formatDecimal(kcal)}kcal`
    }

    const desc = pickValue([item], ['desc', 'food_recipes_desc', 'food_desc', 'energy_desc', 'remark'])
    return `${desc || ''}`.trim()
}

const normalizeFoods = (detail: any): DietFoodItem[] => {
    const resultData = detail?.task?.result_data || {}
    const listSource = [
        resultData.food_recipe_list,
        resultData.food_list,
        resultData.foods,
        resultData.dish_list,
        resultData.diet_list,
        resultData.punch_foods,
        resultData.items,
    ].find(value => Array.isArray(value))

    const foods = toArray<Record<string, any>>(listSource)
        .map((item, index) => ({
            title: `${pickValue([item], ['title', 'food_recipes_name', 'food_name', 'dish_name', 'name', 'text']) || ''}`.trim(),
            amountText: buildAmountText(item, index),
            desc: buildFoodDesc(item),
            image: `${pickValue([item], ['image', 'img', 'pic', 'cover', 'food_image', 'dish_image', 'pic_view_address', 'pic_address']) || ingredientDefault}`.trim(),
        }))
        .filter(item => item.title)

    return foods
}

const normalizeImages = (detail: any) => {
    const resultData = detail?.task?.result_data || {}
    const source = [
        resultData.image_list,
        resultData.diet_images,
        resultData.diet_images_url,
        resultData.image_urls,
        resultData.images,
        resultData.pics,
    ].find(value => Array.isArray(value))

    return toArray<any>(source)
        .map((item) => {
            if (typeof item === 'string')
                return `${item || ''}`.trim()
            return `${item?.visit_url || item?.url || item?.file_url || item?.download_url || item?.path || ''}`.trim()
        })
        .filter(Boolean)
}

const normalizeRecord = (detail: any): DietRecordData => {
    const resultData = detail?.task?.result_data || {}
    return {
        foods: normalizeFoods(detail),
        description: `${pickValue([resultData], ['diet_desc', 'description', 'remark', 'food_desc']) || ''}`.trim(),
        images: normalizeImages(detail),
        punchTime: `${pickValue([resultData], ['punch_time', 'measure_time', 'created_at']) || ''}`.trim(),
    }
}

const normalizeGuide = (detail: any): DietGuideData => {
    const review = detail?.review || {}
    const reviewData = detail?.review?.data || {}
    const timeText = `${pickValue([reviewData, review], ['operate_at', 'review_time', 'updated_at', 'created_at']) || ''}`.trim()
    const author = `${pickValue([reviewData, review], ['operator_name', 'author_name', 'doctor_name']) || ''}`.trim()
    const organization = `${pickValue([reviewData, review], ['organization_name', 'org_name', 'operator_org_name', 'team_name']) || ''}`.trim()
    const content = `${pickValue([reviewData, review], ['review_content', 'content', 'suggestion']) || ''}`.trim()

    return {
        timeText: timeText && dayjs(timeText).isValid() ? dayjs(timeText).format('YYYY-MM-DD HH:mm') : timeText,
        author,
        organization,
        content,
    }
}

const normalizeRecommendFoodsFromApi = (nextMealData?: NextMealResponseData | null) => {
    const items = toArray(nextMealData?.resource_data?.items)
        .map((item: any) => ({
            category: `${item?.type || item?.type_name || ''}`.trim(),
            content: `${item?.notes || item?.content || ''}`.trim(),
        }))
        .filter(item => item.category && item.content)

    return items
}

export const normalizeDietDetailData = (
    detail: any,
    summaryData?: DietNutritionResponseData | null,
    nextMealData?: NextMealResponseData | null,
): DietDetailPageData => {
    const runtimeParams = detail?.instance?.runtime_params || {}
    const recommendFoods = normalizeRecommendFoodsFromApi(nextMealData)
    const runtimeRecommendFoods = normalizeRecommendFoods(runtimeParams)
    const mealTime = normalizeMealTime({
        ...runtimeParams,
        suggest_time: nextMealData?.time,
        meal_time: nextMealData?.resource_data?.time || nextMealData?.time,
    })

    return {
        summary: normalizeSummary(summaryData),
        record: normalizeRecord(detail),
        guide: normalizeGuide(detail),
        recommendFoods: recommendFoods.length ? recommendFoods : runtimeRecommendFoods,
        mealTime,
    }
}
