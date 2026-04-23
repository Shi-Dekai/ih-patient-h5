import type { GpmUploaderFileListItem } from '@src/components/UI'
import imageCamera from '@src/assets/home/blood-camera.png'
import imageEdit from '@src/assets/svg/task/blood-edit.svg'
import foodType04 from '@src/assets/task/food-type_04.png'
import ingredientAdd from '@src/assets/task/ingredient-add.png'
import ingredientDefault from '@src/assets/task/ingredient-default.png'
import ingredientDishLibrary from '@src/assets/task/ingredient-dish-library.png'
import ingredientExplain from '@src/assets/task/ingredient-explain.png'
import ingredientReplace from '@src/assets/task/ingredient-replace.png'
import { GpmLoading, GpmPopup } from '@src/components/UI'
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
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import { normalizeRecommendFoods, recommendFoodIconMap } from './recommend'
import './styles.scss'

interface FoodSelectOption {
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

interface IngredientListItem {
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
    unit_name?: string
    calorie?: number | string
    protein?: number | string
    fat?: number | string
    carbohydrates?: number | string
}

interface SelectedFoodItem extends FoodSelectOption {
    quantity: string
    unit: string
}

interface UploadedImageResult {
    file_id?: string | number
    file_path: string
    visit_url: string
}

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
            pendingFoodValue: '',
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
        const canConfirmFood = computed(() => !!state.pendingFoodValue)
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
            state.pendingFoodValue = foodIndex > -1 ? state.formData.selectedFoods[foodIndex]?.value || '' : ''
            state.foodPopupVisible = true
            if (!ingredientLoaded.value)
                loadIngredientOptions()
        }

        const closeFoodPopup = () => {
            state.foodPopupVisible = false
            state.editingFoodIndex = -1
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
            if (!state.pendingFoodValue) {
                showToast({ message: '请选择食谱' })
                return
            }

            const currentOption = foodOptions.value.find(item => item.value === state.pendingFoodValue)
            if (!currentOption) {
                showToast({ message: '未找到所选食谱' })
                return
            }

            if (state.editingFoodIndex > -1) {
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
                const duplicateIndex = state.formData.selectedFoods.findIndex(item => item.value === currentOption.value)
                if (duplicateIndex > -1) {
                    const duplicateFood = state.formData.selectedFoods[duplicateIndex]
                    const nextQuantity = (toNumber(duplicateFood?.quantity) ?? 1) + 1
                    state.formData.selectedFoods.splice(duplicateIndex, 1, {
                        ...duplicateFood,
                        quantity: `${nextQuantity}`,
                    })
                    showToast({ message: '已增加1份' })
                    closeFoodPopup()
                    return
                }
                state.formData.selectedFoods.push(createSelectedFood(currentOption))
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
                                        <section class={bem('recommendCard')}>
                                            <div class={bem('recommendHeader')}>
                                                <span class={bem('recommendTitle')}>推荐食材</span>
                                                <button class={bem('recommendLink')} type="button" onClick={handleOpenRecommendDetail}>
                                                    <span>详情</span>
                                                    <span class={bem('recommendLinkArrow')} />
                                                </button>
                                            </div>
                                            <div class={bem('recommendBody')}>
                                                {
                                                    recommendFoods.value.map((item, index) => (
                                                        <div class={bem('recommendItem')} key={`${item.category}-${index}`}>
                                                            <div class={bem('recommendItemTop')}>
                                                                <img class={bem('recommendIcon')} src={recommendFoodIconMap[item.category] || recommendFoodIconMap['主食类']} alt={item.category} />
                                                                <span class={bem('recommendItemTitle')}>{item.category}</span>
                                                            </div>
                                                            <p class={bem('recommendItemText')}>{item.content}</p>
                                                        </div>
                                                    ))
                                                }
                                            </div>
                                        </section>

                                        <section class={bem('dietCard')}>
                                            <div class={bem('dietHeader')}>
                                                <span class={bem('dietTitle')}>饮食打卡</span>
                                                <span class={bem('dietSubtitle')}>建议从菜品库中选择哦，营养分析更全面</span>
                                            </div>
                                            <div class={bem('dietBody')}>
                                                <div class={bem('sectionRow')}>
                                                    <div class={bem('sectionLabel')}>
                                                        <img class={bem('sectionIcon')} src={ingredientDishLibrary} alt="菜品库" />
                                                        <span>菜品库</span>
                                                    </div>
                                                    <button class={bem('addFoodButton')} type="button" onClick={() => openFoodPopup()}>
                                                        <img class={bem('addFoodButtonIcon')} src={ingredientAdd} alt="添加" />
                                                        <span>添加</span>
                                                    </button>
                                                </div>

                                                {
                                                    !!state.formData.selectedFoods.length && (
                                                        <div class={bem('foodCardList')}>
                                                            {
                                                                state.formData.selectedFoods.map((food, index) => (
                                                                    <button class={bem('foodCard')} type="button" key={`${food.value}-${index}`} onClick={() => openFoodPopup(index)}>
                                                                        <div class={bem('foodCardThumb', { placeholder: !food.image })}>
                                                                            {
                                                                                food.image
                                                                                    ? <img class={bem('foodCardImage')} src={food.image} alt={food.text} />
                                                                                    : <img class={bem('foodCardPlaceholder')} src={ingredientDefault} alt="默认食材图" />
                                                                            }
                                                                            <img class={bem('foodCardReplace')} src={ingredientReplace} alt="替换" />
                                                                        </div>
                                                                        <div class={bem('foodCardContent')}>
                                                                            <div class={bem('foodCardTop')}>
                                                                                <div class={bem('foodCardTitleRow')}>
                                                                                    <div class={bem('foodCardTitle')}>{food.text}</div>
                                                                                    <span class={bem('foodCardAmount')}>{`x${food.quantity}${food.unit}`}</span>
                                                                                    <button
                                                                                        class={bem('foodCardEdit')}
                                                                                        type="button"
                                                                                        onClick={(event) => {
                                                                                            event.stopPropagation()
                                                                                            openQuantityPopup(index)
                                                                                        }}
                                                                                    >
                                                                                        <img class={bem('foodCardEditIcon')} src={imageEdit} alt="编辑数量" />
                                                                                    </button>
                                                                                </div>
                                                                                <button
                                                                                    class={bem('foodCardDelete')}
                                                                                    type="button"
                                                                                    onClick={(event) => {
                                                                                        event.stopPropagation()
                                                                                        handleDeleteFood(index)
                                                                                    }}
                                                                                >
                                                                                    ×
                                                                                </button>
                                                                            </div>
                                                                            <div class={bem('foodCardDesc')}>{food.desc || '已添加到本次饮食打卡'}</div>
                                                                        </div>
                                                                    </button>
                                                                ))
                                                            }
                                                        </div>
                                                    )
                                                }

                                                <div class={bem('sectionRow', { textarea: true })}>
                                                    <div class={bem('sectionLabel')}>
                                                        <img class={bem('sectionIcon')} src={ingredientExplain} alt="菜品说明" />
                                                        <span>菜品说明</span>
                                                    </div>
                                                </div>
                                                <textarea
                                                    class={bem('textarea')}
                                                    value={state.formData.description}
                                                    placeholder="用文字记录您的饮食内容"
                                                    maxlength={200}
                                                    onInput={(event) => {
                                                        state.formData.description = (event.target as HTMLTextAreaElement).value
                                                    }}
                                                />

                                                <input
                                                    ref={cameraInput}
                                                    class={bem('cameraInput')}
                                                    type="file"
                                                    accept="image/*"
                                                    capture="environment"
                                                    multiple
                                                    onChange={handleFileChange}
                                                />

                                                {
                                                    state.imageList.length
                                                        ? (
                                                                <div class={bem('photoGrid')}>
                                                                    {
                                                                        state.imageList.map((item, index) => (
                                                                            <div class={bem('photoItem')} key={`${item.name || 'image'}-${index}`}>
                                                                                <img
                                                                                    class={bem('photoImage')}
                                                                                    src={`${item.url || item.content || ''}`}
                                                                                    alt={`饮食打卡图片${index + 1}`}
                                                                                    onClick={() => handlePreviewImage(index)}
                                                                                />
                                                                                <button class={bem('photoDelete')} type="button" onClick={() => handleDeleteImage(index)}>−</button>
                                                                            </div>
                                                                        ))
                                                                    }
                                                                    {
                                                                        canAddImage.value && (
                                                                            <button class={bem('photoAddButton')} type="button" onClick={handleOpenCamera}>
                                                                                <img class={bem('cameraIcon')} src={imageCamera} alt="" />
                                                                                <span class={bem('photoAddText')}>拍照打卡</span>
                                                                            </button>
                                                                        )
                                                                    }
                                                                </div>
                                                            )
                                                        : (
                                                                <button class={bem('emptyUpload')} type="button" onClick={handleOpenCamera}>
                                                                    <img class={bem('cameraIcon')} src={imageCamera} alt="" />
                                                                    <span class={bem('emptyUploadText')}>拍照打卡</span>
                                                                </button>
                                                            )
                                                }
                                            </div>
                                        </section>
                                    </div>

                                    <div class={bem('footer')}>
                                        <div class={bem('footerInner')}>
                                            <button class={bem('timeButton')} type="button" onClick={() => (state.timePickerVisible = true)}>
                                                <div class={bem('timeButtonContent')}>
                                                    <IconCustom icon="task/blood-time" style="margin-right: 8px" size={19} />
                                                    <span>{displayMeasureTime.value}</span>
                                                </div>
                                                <span class={bem('timeButtonArrow')} />
                                            </button>
                                            <button class={bem('submitButton')} type="button" onClick={handleSubmit}>提交</button>
                                        </div>
                                    </div>

                                    <GpmPopup show={state.foodPopupVisible} position="bottom" round onUpdate:show={show => !show && closeFoodPopup()}>
                                        <div class={bem('foodPopup')}>
                                            <div class={bem('foodPopupHeader')}>
                                                <span class={bem('foodPopupTitle')}>{state.editingFoodIndex > -1 ? '替换食谱' : '添加食谱'}</span>
                                                <button class={bem('foodPopupClose')} type="button" onClick={closeFoodPopup}>×</button>
                                            </div>
                                            <div class={bem('foodSearchRow')}>
                                                <div class={bem('foodSearchBox')}>
                                                    <span class={bem('foodSearchIcon')}>⌕</span>
                                                    <input
                                                        class={bem('foodSearchInput')}
                                                        value={state.keyword}
                                                        placeholder="请输入食谱名称"
                                                        onInput={(event) => {
                                                            state.keyword = (event.target as HTMLInputElement).value
                                                        }}
                                                    />
                                                    {
                                                        state.keyword && (
                                                            <button
                                                                class={bem('foodSearchClear')}
                                                                type="button"
                                                                onClick={() => {
                                                                    state.keyword = ''
                                                                }}
                                                            >
                                                                ×
                                                            </button>
                                                        )
                                                    }
                                                </div>
                                                <button class={bem('foodSearchButton')} type="button">搜索</button>
                                            </div>
                                            <div class={bem('foodList')}>
                                                {
                                                    state.ingredientLoading && (
                                                        <div class={bem('foodEmpty')}>食谱加载中...</div>
                                                    )
                                                }
                                                {
                                                    !state.ingredientLoading && filteredFoodOptions.value.map((item) => {
                                                        const active = state.pendingFoodValue === item.value
                                                        return (
                                                            <button class={bem('foodOption', { active })} type="button" key={item.value} onClick={() => (state.pendingFoodValue = item.value)}>
                                                                <div class={bem('foodOptionThumb', { placeholder: !item.image })}>
                                                                    {
                                                                        item.image
                                                                            ? <img class={bem('foodOptionImage')} src={item.image} alt={item.text} />
                                                                            : <img class={bem('foodOptionPlaceholder')} src={ingredientDefault} alt="默认食材图" />
                                                                    }
                                                                </div>
                                                                <div class={bem('foodOptionContent')}>
                                                                    <div class={bem('foodOptionTitle')}>{item.text}</div>
                                                                    <div class={bem('foodOptionDesc')}>{item.desc || '暂无营养说明'}</div>
                                                                </div>
                                                                <span class={bem('foodOptionRadio', { active })}>
                                                                    { active ? '✓' : '' }
                                                                </span>
                                                            </button>
                                                        )
                                                    })
                                                }
                                                {
                                                    !state.ingredientLoading && !filteredFoodOptions.value.length && (
                                                        <div class={bem('foodEmpty')}>暂无匹配食谱</div>
                                                    )
                                                }
                                            </div>
                                            <button class={bem('foodPopupConfirm', { disabled: !canConfirmFood.value })} type="button" onClick={handleConfirmFood}>确认</button>
                                        </div>
                                    </GpmPopup>

                                    <GpmPopup show={state.quantityPopupVisible} position="bottom" round onUpdate:show={show => !show && closeQuantityPopup()}>
                                        <div class={bem('popup')}>
                                            <div class={bem('popupHeader')}>
                                                <span>{currentQuantityFood.value?.text ? `编辑${currentQuantityFood.value.text}数量` : '编辑数量'}</span>
                                                <button class={bem('popupClose')} type="button" onClick={closeQuantityPopup}>×</button>
                                            </div>
                                            <div class={bem('quantityForm')}>
                                                <div class={bem('quantityField')}>
                                                    <span class={bem('quantityLabel')}>数量</span>
                                                    <input
                                                        class={bem('quantityInput')}
                                                        value={state.quantityInput}
                                                        type="number"
                                                        min="1"
                                                        step="1"
                                                        placeholder="请输入数量"
                                                        onInput={(event) => {
                                                            state.quantityInput = (event.target as HTMLInputElement).value
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                            <button class={bem('popupSubmit')} type="button" onClick={handleSaveQuantity}>保存</button>
                                        </div>
                                    </GpmPopup>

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
