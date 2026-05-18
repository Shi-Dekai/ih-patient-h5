import type { GpmUploaderFileListItem } from '@src/components/UI'
import type { FoodSelectOption, IngredientListItem, SelectedFoodItem, UploadedImageResult } from './types'
import { GpmLoading } from '@src/components/UI'
import { router } from '@src/router'
import { showImagePreview } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { dayjs } from '@src/utils/time.ts'
import { showToast } from '@src/utils/toast.ts'
import { confirmPlanDetail, getPlanDetail } from '@src/views/Home/Detail/Plan/server.ts'
import { TimePickerPopup } from '@src/views/Home/Detail/shared/components/TimePickerPopup.tsx'
import { TASK_STATUS } from '@src/views/Home/dict.ts'
import { getRecipeList, uploadBase64 } from '@src/views/Home/server.ts'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import { DietFooter } from './components/DietFooter'
import { DietFormSection } from './components/DietFormSection'
import { FoodSelectPopup } from './components/FoodSelectPopup'
import { QuantityEditPopup } from './components/QuantityEditPopup'
import { RecommendSection } from './components/RecommendSection'
import { normalizeRecommendFoods } from './recommend'
import { syncDietPageTitle } from './title'
import './styles.scss'

const [name, bem] = createNamespace('TaskDetailDiet')

const componentProps = {} as const

const getCurrentTimeValues = () => {
    const current = new Date()
    return [current.getHours(), current.getMinutes(), current.getSeconds()]
}

const padTimeValue = (value: number) => `${value}`.padStart(2, '0')

const formatTimeValues = (values: number[]) => values.map(padTimeValue).join(':')

const toArray = <T = any, >(value: unknown): T[] => {
    if (Array.isArray(value))
        return value as T[]
    if (value == null)
        return []
    return [value as T]
}

const getValueByKeys = (source: Record<string, any>, keys: string[]) => {
    for (const key of keys) {
        const value = source?.[key]
        if (value !== undefined && value !== null && `${value}`.trim() !== '')
            return value
    }
    return undefined
}

const normalizeFoodOptions = (runtimeParams?: Record<string, any>) => {
    const source = [
        runtimeParams?.food_list,
        runtimeParams?.dish_list,
        runtimeParams?.recipe_list,
        runtimeParams?.meal_list,
        runtimeParams?.foods,
        runtimeParams?.diet_list,
    ].find(value => Array.isArray(value))

    const normalized = toArray(source)
        .map((item: any, index) => ({
            text: `${item?.text || item?.food_name || item?.dish_name || item?.recipe_name || item?.meal_name || item?.name || ''}`.trim(),
            value: `${item?.value || item?.food_code || item?.dish_code || item?.recipe_code || item?.meal_code || item?.id || index + 1}`,
            desc: `${item?.desc || item?.food_desc || item?.recipe_desc || item?.meal_desc || item?.energy_desc || item?.remark || ''}`.trim(),
            image: `${item?.image || item?.img || item?.pic || item?.cover || item?.food_image || item?.dish_image || ''}`.trim(),
            code: `${item?.food_code || item?.dish_code || item?.recipe_code || item?.meal_code || item?.code || item?.id || index + 1}`,
            id: `${item?.id || item?.code || index + 1}`,
            categoryId: item?.recipe_category?.id || item?.category_id || item?.type,
            categoryName: `${item?.recipe_category?.name || item?.category_name || item?.type_name || ''}`.trim(),
            recipeType: `${item?.food_recipes_type || item?.recipe_type || item?.type_code || item?.type || ''}`.trim(),
            defaultQuantity: '1',
            defaultUnit: `${getValueByKeys(item, ['unit_name', 'unit', 'count_unit', 'weight_unit']) || ''}`.trim(),
            calorie: item?.calorie,
            protein: item?.protein,
            fat: item?.fat,
            carbohydrates: item?.carbohydrates,
        }))
        .filter(item => item.text)

    return normalized
}

const formatIngredientDesc = (item: IngredientListItem) => {
    const weight = `${item.weight ?? ''}`.trim()
    const unit = `${item.unit_name || item.weight_unit || 'g'}`.trim()
    const calorie = `${item.calorie ?? ''}`.trim()

    if (weight && calorie)
        return `每份约${weight}${unit}/${calorie}kcal`
    if (weight)
        return `每份约${weight}${unit}`
    if (calorie)
        return `每份约${calorie}kcal`
    return ''
}

const normalizeIngredientRows = (rows?: IngredientListItem[]) => {
    const normalized = toArray(rows)
        .map((item: IngredientListItem, index) => ({
            text: `${item?.name || ''}`.trim(),
            value: `${item?.code || item?.id || index + 1}`,
            code: `${item?.code || item?.id || index + 1}`,
            id: `${item?.id || item?.code || index + 1}`,
            desc: `${item?.introduction || formatIngredientDesc(item) || ''}`.trim(),
            image: `${item?.pic_view_address || item?.pic_address || ''}`.trim(),
            categoryId: item?.recipe_category?.id || item?.category_id || item?.type,
            categoryName: `${item?.recipe_category?.name || item?.classfiy_name || item?.type_name || ''}`.trim(),
            introduction: `${item?.introduction || ''}`.trim(),
            recipeType: `${item?.food_recipes_type || 'recipe'}`.trim(),
            defaultQuantity: '1',
            defaultUnit: `${item?.unit || item?.unit_name || item?.weight_unit || '份' || ''}`.trim(),
            calorie: item?.calorie,
            protein: item?.protein,
            fat: item?.fat,
            carbohydrates: item?.carbohydrates,
        }))
        .filter((item: FoodSelectOption) => item.text)

    return normalized
}

const readFileAsDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(`${reader.result || ''}`)
    reader.onerror = () => reject(new Error('读取图片失败'))
    reader.readAsDataURL(file)
})

const createSelectedFood = (option: FoodSelectOption): SelectedFoodItem => ({
    ...option,
    quantity: `${option.defaultQuantity || '1'}`.trim() || '1',
    unit: `${option.defaultUnit || '份'}`.trim() || '份',
})

const toNumber = (value: unknown) => {
    if (typeof value === 'number' && Number.isFinite(value))
        return value
    const match = `${value ?? ''}`.match(/-?\d+(?:\.\d+)?/)
    return match ? Number(match[0]) : undefined
}

const resolveUploadResult = (payload: any): UploadedImageResult => {
    const candidate = Array.isArray(payload)
        ? payload[0]
        : Array.isArray(payload?.data)
            ? payload.data[0]
            : Array.isArray(payload?.list)
                ? payload.list[0]
                : payload?.data && typeof payload.data === 'object'
                    ? payload.data
                    : payload

    const file_id = candidate?.file_id
    const file_path = `${candidate?.file_path || candidate?.path || candidate?.key || ''}`.trim()
    const visit_url = `${candidate?.visit_url || candidate?.url || candidate?.file_url || candidate?.download_url || ''}`.trim()

    if (!file_path || !visit_url)
        throw new Error('上传结果缺少图片字段')

    return { file_id, file_path, visit_url }
}

export const TaskDetailDiet = defineComponent(
    () => {
        const routeQuery = router.currentRoute.value.query
        syncDietPageTitle(`${routeQuery.meal_label || ''}`)
        const isRetakeMode = computed(() => `${routeQuery.retake || ''}` === '1')
        const loading = ref(true)
        const detail = ref<any>({})
        const ingredientLoaded = ref(false)
        const cameraInput = ref<HTMLInputElement>()
        const state = reactive({
            foodPopupVisible: false,
            quantityPopupVisible: false,
            timePickerVisible: false,
            ingredientLoading: false,
            imageList: [] as GpmUploaderFileListItem[],
            timeValues: getCurrentTimeValues(),
            keyword: '',
            pendingFoodValues: [] as string[],
            editingFoodIndex: -1,
            quantityEditingIndex: -1,
            quantityInput: '',
            ingredientOptions: [] as FoodSelectOption[],
            formData: {
                selectedFoods: [] as SelectedFoodItem[],
                description: '',
                measureTime: formatTimeValues(getCurrentTimeValues()),
            },
        })

        const recommendFoods = computed(() => normalizeRecommendFoods(detail.value?.instance?.resource_data || {}))
        const runtimeFoodOptions = computed(() => normalizeFoodOptions(detail.value?.instance?.runtime_params || {}))
        const foodOptions = computed(() => state.ingredientOptions.length ? state.ingredientOptions : runtimeFoodOptions.value)
        const displayMeasureTime = computed(() => state.formData.measureTime.slice(0, 5))
        const previewImages = computed(() => state.imageList.map(item => `${item.url || item.content || ''}`).filter(Boolean))
        const canAddImage = computed(() => state.imageList.length < 4)
        const filteredFoodOptions = computed(() => {
            const keyword = state.keyword.trim().toLowerCase()
            if (!keyword)
                return foodOptions.value
            return foodOptions.value.filter(item => (`${item.text} ${item.desc || ''}`).toLowerCase().includes(keyword))
        })
        const canConfirmFood = computed(() => state.pendingFoodValues.length > 0)
        const currentQuantityFood = computed(() => state.formData.selectedFoods[state.quantityEditingIndex])

        const resetFormData = () => {
            state.formData.selectedFoods = []
            state.formData.description = ''
            state.timeValues = getCurrentTimeValues()
            state.formData.measureTime = formatTimeValues(state.timeValues)
            state.imageList = []
            state.editingFoodIndex = -1
            state.quantityEditingIndex = -1
            state.quantityInput = ''
        }

        const loadIngredientOptions = async () => {
            if (state.ingredientLoading)
                return

            state.ingredientLoading = true
            try {
                const res = await getRecipeList({ page_number: 1, page_size: 99 })
                state.ingredientOptions = normalizeIngredientRows(res?.data?.rows)
                ingredientLoaded.value = true
            }
            catch {
                if (!ingredientLoaded.value)
                    state.ingredientOptions = runtimeFoodOptions.value
                showToast({ message: '食谱列表加载失败，请稍后重试' })
            }
            finally {
                state.ingredientLoading = false
            }
        }

        const openFoodPopup = (foodIndex = -1) => {
            state.keyword = ''
            state.editingFoodIndex = foodIndex
            state.pendingFoodValues = foodIndex > -1 ? [`${state.formData.selectedFoods[foodIndex]?.value || ''}`].filter(Boolean) : []
            state.foodPopupVisible = true
            if (!ingredientLoaded.value)
                loadIngredientOptions()
        }

        const closeFoodPopup = () => {
            state.foodPopupVisible = false
            state.editingFoodIndex = -1
            state.pendingFoodValues = []
        }

        const openQuantityPopup = (foodIndex: number) => {
            const currentFood = state.formData.selectedFoods[foodIndex]
            if (!currentFood)
                return

            state.quantityEditingIndex = foodIndex
            state.quantityInput = currentFood.quantity || ''
            state.quantityPopupVisible = true
        }

        const closeQuantityPopup = () => {
            state.quantityPopupVisible = false
            state.quantityEditingIndex = -1
            state.quantityInput = ''
        }

        const detailGet = async () => {
            loading.value = true
            try {
                const { data } = await getPlanDetail({ instance_id: `${routeQuery.instance_id || ''}` })
                if (![TASK_STATUS.PENDING, TASK_STATUS.TIMEOUT, TASK_STATUS.DOING].includes(Number(data?.task?.status)) && !isRetakeMode.value) {
                    router.replace({ name: 'TaskDetailDietDetail', query: routeQuery })
                    return
                }
                detail.value = data
                resetFormData()
            }
            finally {
                loading.value = false
            }
        }

        const handleOpenRecommendDetail = () => {
            router.push({
                name: 'TaskDetailDietRecommend',
                query: routeQuery,
            })
        }

        const handleConfirmFood = () => {
            if (!state.pendingFoodValues.length) {
                showToast({ message: '请选择食谱' })
                return
            }

            if (state.editingFoodIndex > -1) {
                const currentValue = state.pendingFoodValues[0]
                const currentOption = foodOptions.value.find(item => item.value === currentValue)
                if (!currentOption) {
                    showToast({ message: '未找到所选食谱' })
                    return
                }

                const duplicateIndex = state.formData.selectedFoods.findIndex((item, index) => item.value === currentOption.value && index !== state.editingFoodIndex)
                if (duplicateIndex > -1) {
                    const duplicateFood = state.formData.selectedFoods[duplicateIndex]
                    const nextQuantity = (toNumber(duplicateFood?.quantity) ?? 1) + 1
                    state.formData.selectedFoods.splice(duplicateIndex, 1, {
                        ...duplicateFood,
                        quantity: `${nextQuantity}`,
                    })
                    state.formData.selectedFoods.splice(state.editingFoodIndex, 1)
                    showToast({ message: '已合并到已有食谱，份数+1' })
                    closeFoodPopup()
                    return
                }

                const previousFood = state.formData.selectedFoods[state.editingFoodIndex]
                state.formData.selectedFoods.splice(state.editingFoodIndex, 1, {
                    ...createSelectedFood(currentOption),
                    quantity: previousFood?.quantity || `${currentOption.defaultQuantity || '1'}`.trim() || '1',
                    unit: previousFood?.unit || `${currentOption.defaultUnit || '份'}`.trim() || '份',
                })
            }
            else {
                let addedCount = 0
                let increasedCount = 0

                state.pendingFoodValues.forEach((value) => {
                    const currentOption = foodOptions.value.find(item => item.value === value)
                    if (!currentOption)
                        return

                    const duplicateIndex = state.formData.selectedFoods.findIndex(item => item.value === currentOption.value)
                    if (duplicateIndex > -1) {
                        const duplicateFood = state.formData.selectedFoods[duplicateIndex]
                        const nextQuantity = (toNumber(duplicateFood?.quantity) ?? 1) + 1
                        state.formData.selectedFoods.splice(duplicateIndex, 1, {
                            ...duplicateFood,
                            quantity: `${nextQuantity}`,
                        })
                        increasedCount += 1
                        return
                    }

                    state.formData.selectedFoods.push(createSelectedFood(currentOption))
                    addedCount += 1
                })

                if (!addedCount && !increasedCount) {
                    showToast({ message: '未找到所选食谱' })
                    return
                }

                if (addedCount && increasedCount)
                    showToast({ message: `已添加${addedCount}个食谱，${increasedCount}个已增加1份` })
                else if (addedCount > 1)
                    showToast({ message: `已添加${addedCount}个食谱` })
                else if (increasedCount)
                    showToast({ message: increasedCount > 1 ? `${increasedCount}个食谱已增加1份` : '已增加1份' })
            }

            closeFoodPopup()
        }

        const handlePreviewImage = (index: number) => {
            if (!previewImages.value.length)
                return
            showImagePreview({
                images: previewImages.value,
                startPosition: index,
            })
        }

        const handleDeleteImage = (index: number) => {
            state.imageList.splice(index, 1)
        }

        const handleDeleteFood = (index: number) => {
            state.formData.selectedFoods.splice(index, 1)
        }

        const handleOpenCamera = () => {
            if (!canAddImage.value)
                return
            cameraInput.value?.click()
        }

        const handleFileChange = async (event: Event) => {
            const input = event.target as HTMLInputElement
            const files = Array.from(input.files || []).slice(0, 4 - state.imageList.length)
            if (!files.length) {
                input.value = ''
                return
            }

            try {
                const nextItems = await Promise.all(files.map(async (file, index) => {
                    const content = await readFileAsDataUrl(file)
                    return {
                        file,
                        content,
                        url: content,
                        isImage: true,
                        status: 'done' as const,
                        message: '',
                        name: file.name || `diet-upload-${state.imageList.length + index + 1}`,
                    }
                }))
                state.imageList = state.imageList.concat(nextItems).slice(0, 4)
            }
            catch {
                showToast({ message: '图片读取失败，请重试' })
            }
            finally {
                input.value = ''
            }
        }

        const uploadDietImage = async (item: GpmUploaderFileListItem): Promise<UploadedImageResult> => {
            const currentUrl = `${item.url || item.content || ''}`.trim()
            if (currentUrl && !currentUrl.startsWith('data:')) {
                return {
                    file_path: `${item.name || ''}`.trim(),
                    visit_url: currentUrl,
                }
            }

            const base64Content = `${item.content || item.url || ''}`.trim()
            if (!base64Content)
                throw new Error('缺少图片内容')

            const response = await uploadBase64({
                file_base64: base64Content,
            })

            return resolveUploadResult(response?.data ?? response)
        }

        const handleSaveQuantity = () => {
            const quantity = state.quantityInput.trim()
            const quantityNumber = toNumber(quantity)

            if (!quantity || quantityNumber === undefined || quantityNumber < 1 || !Number.isInteger(quantityNumber)) {
                showToast({ message: '请输入大于等于1的整数份数' })
                return
            }

            if (state.quantityEditingIndex < 0 || !state.formData.selectedFoods[state.quantityEditingIndex])
                return

            state.formData.selectedFoods[state.quantityEditingIndex] = {
                ...state.formData.selectedFoods[state.quantityEditingIndex],
                quantity: `${quantityNumber}`,
            }
            closeQuantityPopup()
        }

        const handleSubmit = async () => {
            const description = state.formData.description.trim()
            const selectedFoods = state.formData.selectedFoods

            if (!selectedFoods.length && !description && !state.imageList.length) {
                showToast({ message: '请先添加菜品、填写说明或上传图片' })
                return
            }

            let uploadedImages: UploadedImageResult[] = []
            try {
                uploadedImages = await Promise.all(state.imageList.map(item => uploadDietImage(item)))
            }
            catch {
                showToast({ message: '图片上传失败，请稍后重试' })
                return
            }

            const imageList = uploadedImages.map(item => ({
                ...(item.file_id !== undefined ? { file_id: item.file_id } : {}),
                file_path: item.file_path,
            }))
            const dietValueParts = [
                selectedFoods.map(item => item.text).filter(Boolean).join(' / '),
            ].filter(Boolean)
            const foodRecipeList = selectedFoods.map((item) => {
                const quantity = toNumber(item.quantity) ?? 0
                const calorie = toNumber(item.calorie)
                const protein = toNumber(item.protein)
                const fat = toNumber(item.fat)
                const carbohydrates = toNumber(item.carbohydrates)
                const foodRecipesId = toNumber(item.id)
                const categoryId = toNumber(item.categoryId)
                const actualCalorie = calorie !== undefined ? Number((calorie * quantity).toFixed(2)) : undefined

                return {
                    ...(foodRecipesId !== undefined ? { food_recipes_id: foodRecipesId } : {}),
                    food_recipes_uuid: `${item.code || ''}`.trim(),
                    ...(item.categoryName || categoryId !== undefined
                        ? {
                                recipe_category: {
                                    ...(categoryId !== undefined ? { id: categoryId } : {}),
                                    ...(item.categoryName ? { name: item.categoryName } : {}),
                                },
                            }
                        : {}),
                    food_recipes_type: `${item.recipeType || 'recipe'}`.trim(),
                    food_recipes_name: item.text,
                    food_recipes_desc: item.introduction || item.desc || null,
                    food_recipes_unit: item.unit || '',
                    ...(calorie !== undefined ? { food_recipes_calorie: calorie } : {}),
                    ...(protein !== undefined ? { food_recipes_protein: protein } : {}),
                    ...(fat !== undefined ? { food_recipes_fat: fat } : {}),
                    ...(carbohydrates !== undefined ? { food_recipes_carbohydrates: carbohydrates } : {}),
                    quantity: item.quantity,
                    ...(actualCalorie !== undefined ? { actual_calorie: actualCalorie } : {}),
                }
            })

            await confirmPlanDetail({
                instance_id: `${routeQuery.instance_id || ''}`,
                result_data: {
                    remark: description,
                    image_list: imageList,
                    punch_time: dayjs().format(`YYYY-MM-DD ${state.formData.measureTime}`),
                    food_recipe_list: foodRecipeList,
                    diet_value: dietValueParts.join(' / '),
                    real_value: 'diet_value',
                },
            })

            await showDialog({ title: '提示', message: '提交成功' })
            const nextQuery = { ...routeQuery }
            delete nextQuery.retake
            router.replace({ name: 'TaskDetailDietDetail', query: nextQuery })
        }

        onMounted(detailGet)

        return () => (
            <div class={bem()}>
                {
                    loading.value
                        ? (
                                <div class={bem('loading')}>
                                    <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                </div>
                            )
                        : (
                                <>
                                    <div class={bem('inner')}>
                                        <RecommendSection bem={bem} foods={recommendFoods.value} onViewDetail={handleOpenRecommendDetail} />
                                        <DietFormSection
                                            bem={bem}
                                            cameraInput={cameraInput}
                                            selectedFoods={state.formData.selectedFoods}
                                            description={state.formData.description}
                                            imageList={state.imageList}
                                            canAddImage={canAddImage.value}
                                            onOpenFoodPopup={openFoodPopup}
                                            onOpenQuantityPopup={openQuantityPopup}
                                            onDeleteFood={handleDeleteFood}
                                            onDescriptionInput={(value) => {
                                                state.formData.description = value
                                            }}
                                            onFileChange={handleFileChange}
                                            onPreviewImage={handlePreviewImage}
                                            onDeleteImage={handleDeleteImage}
                                            onOpenCamera={handleOpenCamera}
                                        />
                                    </div>

                                    <DietFooter
                                        bem={bem}
                                        measureTime={displayMeasureTime.value}
                                        onOpenTimePicker={() => (state.timePickerVisible = true)}
                                        onSubmit={handleSubmit}
                                    />

                                    <FoodSelectPopup
                                        bem={bem}
                                        show={state.foodPopupVisible}
                                        isEditing={state.editingFoodIndex > -1}
                                        keyword={state.keyword}
                                        ingredientLoading={state.ingredientLoading}
                                        options={filteredFoodOptions.value}
                                        pendingFoodValues={state.pendingFoodValues}
                                        canConfirm={canConfirmFood.value}
                                        onClose={closeFoodPopup}
                                        onKeywordChange={(value) => {
                                            state.keyword = value
                                        }}
                                        onSelect={(value) => {
                                            if (state.editingFoodIndex > -1) {
                                                state.pendingFoodValues = [value]
                                                return
                                            }

                                            if (state.pendingFoodValues.includes(value)) {
                                                state.pendingFoodValues = state.pendingFoodValues.filter(item => item !== value)
                                                return
                                            }

                                            state.pendingFoodValues = state.pendingFoodValues.concat(value)
                                        }}
                                        onConfirm={handleConfirmFood}
                                    />

                                    <QuantityEditPopup
                                        bem={bem}
                                        show={state.quantityPopupVisible}
                                        title={currentQuantityFood.value?.text ? `编辑${currentQuantityFood.value.text}数量` : '编辑数量'}
                                        quantity={state.quantityInput}
                                        onClose={closeQuantityPopup}
                                        onQuantityChange={(value) => {
                                            state.quantityInput = value
                                        }}
                                        onSubmit={handleSaveQuantity}
                                    />

                                    <TimePickerPopup
                                        show={state.timePickerVisible}
                                        modelValue={state.timeValues}
                                        bem={bem}
                                        onClose={() => (state.timePickerVisible = false)}
                                        onConfirm={(value) => {
                                            state.timeValues = value
                                            state.formData.measureTime = formatTimeValues(value)
                                            state.timePickerVisible = false
                                        }}
                                    />
                                </>
                            )
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default TaskDetailDiet
