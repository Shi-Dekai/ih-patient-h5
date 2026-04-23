import type { RecommendFoodItem } from '../Diet/recommend'
import ingredientDefault from '@src/assets/task/ingredient-default.png'
import { dayjs } from '@src/utils/time.ts'
import { fallbackRecommendFoods, normalizeMealTime, normalizeRecommendFoods } from '../Diet/recommend'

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

const SUMMARY_FALLBACK: NutritionSummary = {
    targetKcal: 1072,
    actualKcal: 139,
    remainingKcal: 933,
    macros: [
        { title: '碳水化合物', intake: 21, target: 81, color: '#6A63FF' },
        { title: '蛋白质', intake: 10, target: 84, color: '#FFB69A' },
        { title: '脂肪', intake: 0, target: 45, color: '#FFD84F' },
    ],
}

const GUIDE_FALLBACK: DietGuideData = {
    timeText: '2025-08-15 16:16',
    author: '个案管理师-王璐璐',
    organization: '小古健康',
    content: '你好呀！看到你今天晚上吃了西红柿炒鸡蛋、番茄土豆牛腩，还有肉包和小米粥。\n\n西红柿炒鸡蛋和牛腩这些荤素搭配挺好的，能提供蛋白质和蔬菜。不过呢，考虑到你目前 BMI 有点超重，还有家族糖尿病病史，晚餐里肉包和小米粥的碳水化合物可能会有点多，再加上西红柿炒鸡蛋如果油放多了，脂肪摄入也会高一些哦。\n\n咱们减重增肌和管理血糖，晚餐尤其要控制好总能量和碳水化合物。建议下次可以把肉包换成杂粮主食，小米粥可以减量或者换成更多蔬菜，炒鸡蛋的时候少放点油就行。\n\n这样会更符合你清淡少油的饮食原则，对你的健康目标也更有帮助呢！',
}

const RECORD_FALLBACK: DietRecordData = {
    foods: [
        { title: '至膳益生四合一综合营养粉', amountText: 'x1袋', desc: '每袋139.2kcal', image: ingredientDefault },
        { title: '酱冬瓜', amountText: 'x1份', desc: '每份0kcal', image: ingredientDefault },
        { title: '莲子瘦肉汤', amountText: 'x1大份', desc: '每份0kcal', image: ingredientDefault },
    ],
    description: '我还吃了包子、一碗小米粥',
    images: [],
    punchTime: '',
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
    fallback: NutritionMacroItem,
): NutritionMacroItem => ({
    title,
    color,
    intake: intake ?? fallback.intake,
    target: target ?? fallback.target,
})

const normalizeSummary = (detail: any): NutritionSummary => {
    const sources = [detail?.task?.result_data, detail?.review?.data, detail?.review, detail?.instance?.runtime_params]

    const targetKcal = toNumber(pickValue(sources, ['target_kcal', 'target_calorie', 'target_calories', 'target_energy', 'nutrition.target_kcal']))
    const actualKcal = toNumber(pickValue(sources, ['actual_kcal', 'intake_kcal', 'consumed_kcal', 'diet_kcal', 'energy_kcal', 'nutrition.actual_kcal']))
    const remainingRaw = toNumber(pickValue(sources, ['remaining_kcal', 'rest_kcal', 'balance_kcal', 'nutrition.remaining_kcal']))

    const carbIntake = toNumber(pickValue(sources, ['carbohydrate_intake', 'carb_intake', 'carbohydrate.actual', 'nutrition.carbohydrate.actual']))
    const carbTarget = toNumber(pickValue(sources, ['carbohydrate_target', 'carb_target', 'carbohydrate.target', 'nutrition.carbohydrate.target']))
    const proteinIntake = toNumber(pickValue(sources, ['protein_intake', 'protein.actual', 'nutrition.protein.actual']))
    const proteinTarget = toNumber(pickValue(sources, ['protein_target', 'protein.target', 'nutrition.protein.target']))
    const fatIntake = toNumber(pickValue(sources, ['fat_intake', 'fat.actual', 'nutrition.fat.actual']))
    const fatTarget = toNumber(pickValue(sources, ['fat_target', 'fat.target', 'nutrition.fat.target']))

    const normalizedTargetKcal = targetKcal ?? SUMMARY_FALLBACK.targetKcal
    const normalizedActualKcal = actualKcal ?? SUMMARY_FALLBACK.actualKcal
    const normalizedRemainingKcal = remainingRaw ?? Math.max(normalizedTargetKcal - normalizedActualKcal, 0)

    return {
        targetKcal: normalizedTargetKcal,
        actualKcal: normalizedActualKcal,
        remainingKcal: normalizedRemainingKcal,
        macros: [
            createMacro('碳水化合物', '#6A63FF', carbIntake, carbTarget, SUMMARY_FALLBACK.macros[0]),
            createMacro('蛋白质', '#FFB69A', proteinIntake, proteinTarget, SUMMARY_FALLBACK.macros[1]),
            createMacro('脂肪', '#FFD84F', fatIntake, fatTarget, SUMMARY_FALLBACK.macros[2]),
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

    return index === 0 ? 'x1份' : ''
}

const buildFoodDesc = (item: Record<string, any>) => {
    const kcal = toNumber(pickValue([item], ['kcal', 'energy', 'calorie', 'food_recipes_calorie', 'energy_kcal']))
    if (kcal !== undefined) {
        const unit = `${pickValue([item], ['desc_prefix', 'energy_prefix']) || '每份'}`.trim()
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
            image: `${pickValue([item], ['image', 'img', 'pic', 'cover', 'food_image', 'dish_image', 'pic_view_address']) || ingredientDefault}`.trim(),
        }))
        .filter(item => item.title)

    if (foods.length)
        return foods

    const singleTitle = `${pickValue([resultData], ['food_name', 'dish_name', 'name']) || ''}`.trim()
    if (singleTitle) {
        return [{
            title: singleTitle,
            amountText: `${pickValue([resultData], ['amount_text', 'quantity_text']) || 'x1份'}`.trim(),
            desc: buildFoodDesc(resultData) || `${pickValue([resultData], ['food_desc']) || '已添加到本次饮食打卡'}`.trim(),
            image: `${pickValue([resultData], ['image', 'img', 'pic', 'food_image']) || ingredientDefault}`.trim(),
        }]
    }

    return RECORD_FALLBACK.foods
}

const normalizeImages = (detail: any) => {
    const resultData = detail?.task?.result_data || {}
    const source = [
        resultData.diet_images,
        resultData.diet_images_url,
        resultData.image_urls,
        resultData.images,
        resultData.pics,
    ].find(value => Array.isArray(value))

    return toArray<string>(source)
        .map(item => `${item || ''}`.trim())
        .filter(Boolean)
}

const normalizeRecord = (detail: any): DietRecordData => {
    const resultData = detail?.task?.result_data || {}
    return {
        foods: normalizeFoods(detail),
        description: `${pickValue([resultData], ['diet_desc', 'description', 'remark', 'food_desc']) || RECORD_FALLBACK.description}`.trim(),
        images: normalizeImages(detail),
        punchTime: `${pickValue([resultData], ['punch_time', 'measure_time', 'created_at']) || ''}`.trim(),
    }
}

const normalizeGuide = (detail: any): DietGuideData => {
    const review = detail?.review || {}
    const timeText = `${pickValue([review], ['review_time', 'updated_at', 'created_at']) || GUIDE_FALLBACK.timeText}`.trim()
    const author = `${pickValue([review], ['operator_name', 'author_name', 'doctor_name']) || GUIDE_FALLBACK.author}`.trim()
    const organization = `${pickValue([review], ['organization_name', 'org_name', 'operator_org_name', 'team_name']) || GUIDE_FALLBACK.organization}`.trim()
    const content = `${pickValue([review], ['review_content', 'content', 'suggestion']) || GUIDE_FALLBACK.content}`.trim()

    return {
        timeText: timeText && dayjs(timeText).isValid() ? dayjs(timeText).format('YYYY-MM-DD HH:mm') : timeText || GUIDE_FALLBACK.timeText,
        author,
        organization,
        content,
    }
}

export const normalizeDietDetailData = (detail: any): DietDetailPageData => {
    const runtimeParams = detail?.instance?.runtime_params || {}
    const recommendFoods = normalizeRecommendFoods(runtimeParams)

    return {
        summary: normalizeSummary(detail),
        record: normalizeRecord(detail),
        guide: normalizeGuide(detail),
        recommendFoods: recommendFoods.length ? recommendFoods : fallbackRecommendFoods,
        mealTime: normalizeMealTime(runtimeParams),
    }
}
