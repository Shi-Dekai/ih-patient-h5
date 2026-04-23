import type { GpmUploaderFileListItem } from '@src/components/UI'

export interface BemMods {
    [key: string]: boolean | string | number | undefined
}

export type BemFn = (element?: string, mods?: BemMods) => string

export interface FoodSelectOption {
    text: string
    value: string
    desc?: string
    image?: string
    code?: string
    id?: string
    categoryId?: number | string
    categoryName?: string
    recipeType?: string
    defaultQuantity?: string
    defaultUnit?: string
    calorie?: number | string
    protein?: number | string
    fat?: number | string
    carbohydrates?: number | string
    introduction?: string
}

export interface IngredientListItem {
    id?: string | number
    code?: string | number
    name?: string
    introduction?: string
    pic_address?: string
    pic_view_address?: string
    type?: number | string
    type_name?: string
    category_id?: number | string
    classfiy_name?: string
    recipe_category?: {
        id?: number | string
        name?: string
    }
    food_recipes_type?: string
    weight?: number | string
    weight_unit?: string
    unit?: string
    unit_name?: string
    calorie?: number | string
    protein?: number | string
    fat?: number | string
    carbohydrates?: number | string
}

export interface SelectedFoodItem extends FoodSelectOption {
    quantity: string
    unit: string
}

export interface UploadedImageResult {
    file_id?: string | number
    file_path: string
    visit_url: string
}

export interface DietFormData {
    selectedFoods: SelectedFoodItem[]
    description: string
    measureTime: string
}

export type DietImageItem = GpmUploaderFileListItem
