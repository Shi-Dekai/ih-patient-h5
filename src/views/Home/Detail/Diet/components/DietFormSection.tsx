import type { Ref } from 'vue'
import type { BemFn, DietImageItem, SelectedFoodItem } from '../types'
import imageCamera from '@src/assets/home/blood-camera.png'
import imageEdit from '@src/assets/svg/task/blood-edit.svg'
import ingredientAdd from '@src/assets/task/ingredient-add.png'
import ingredientDefault from '@src/assets/task/ingredient-default.png'
import ingredientDishLibrary from '@src/assets/task/ingredient-dish-library.png'
import ingredientExplain from '@src/assets/task/ingredient-explain.png'
import ingredientReplace from '@src/assets/task/ingredient-replace.png'

interface DietFormSectionProps {
    bem: BemFn
    title: string
    cameraInput: Ref<HTMLInputElement | undefined>
    selectedFoods: SelectedFoodItem[]
    description: string
    imageList: DietImageItem[]
    canAddImage: boolean
    onOpenFoodPopup: (index?: number) => void
    onOpenQuantityPopup: (index: number) => void
    onDeleteFood: (index: number) => void
    onDescriptionInput: (value: string) => void
    onFileChange: (event: Event) => void
    onPreviewImage: (index: number) => void
    onDeleteImage: (index: number) => void
    onOpenCamera: () => void
}

export const DietFormSection = (props: DietFormSectionProps) => (
    <section class={props.bem('dietCard')}>
        <div class={props.bem('dietHeader')}>
            <span class={props.bem('dietTitle')}>{props.title}</span>
            <span class={props.bem('dietSubtitle')}>建议从菜品库中选择哦，营养分析更全面</span>
        </div>
        <div class={props.bem('dietBody')}>
            <div class={props.bem('sectionRow')}>
                <div class={props.bem('sectionLabel')}>
                    <img class={props.bem('sectionIcon')} src={ingredientDishLibrary} alt="菜品库" />
                    <span>菜品库</span>
                </div>
                <button class={props.bem('addFoodButton')} type="button" onClick={() => props.onOpenFoodPopup()}>
                    <img class={props.bem('addFoodButtonIcon')} src={ingredientAdd} alt="添加" />
                    <span>添加</span>
                </button>
            </div>

            {
                !!props.selectedFoods.length && (
                    <div class={props.bem('foodCardList')}>
                        {
                            props.selectedFoods.map((food, index) => (
                                <button class={props.bem('foodCard')} type="button" key={`${food.value}-${index}`} onClick={() => props.onOpenFoodPopup(index)}>
                                    <div class={props.bem('foodCardThumb', { placeholder: !food.image })}>
                                        {
                                            food.image
                                                ? <img class={props.bem('foodCardImage')} src={food.image} alt={food.text} />
                                                : <img class={props.bem('foodCardPlaceholder')} src={ingredientDefault} alt="默认食材图" />
                                        }
                                        <img class={props.bem('foodCardReplace')} src={ingredientReplace} alt="替换" />
                                    </div>
                                    <div class={props.bem('foodCardContent')}>
                                        <div class={props.bem('foodCardTop')}>
                                            <div class={props.bem('foodCardTitleRow')}>
                                                <div class={props.bem('foodCardTitle')}>{food.text}</div>
                                                <span class={props.bem('foodCardAmount')}>{`x${food.quantity}${food.unit}`}</span>
                                                <button
                                                    class={props.bem('foodCardEdit')}
                                                    type="button"
                                                    onClick={(event) => {
                                                        event.stopPropagation()
                                                        props.onOpenQuantityPopup(index)
                                                    }}
                                                >
                                                    <img class={props.bem('foodCardEditIcon')} src={imageEdit} alt="编辑数量" />
                                                </button>
                                            </div>
                                            <button
                                                class={props.bem('foodCardDelete')}
                                                type="button"
                                                onClick={(event) => {
                                                    event.stopPropagation()
                                                    props.onDeleteFood(index)
                                                }}
                                            >
                                                ×
                                            </button>
                                        </div>
                                        <div class={props.bem('foodCardDesc')}>{food.desc || '已添加到本次饮食打卡'}</div>
                                    </div>
                                </button>
                            ))
                        }
                    </div>
                )
            }

            <div class={props.bem('sectionRow', { textarea: true })}>
                <div class={props.bem('sectionLabel')}>
                    <img class={props.bem('sectionIcon')} src={ingredientExplain} alt="菜品说明" />
                    <span>菜品说明</span>
                </div>
            </div>
            <textarea
                class={props.bem('textarea')}
                value={props.description}
                placeholder="用文字记录您的饮食内容"
                maxlength={200}
                onInput={(event) => {
                    props.onDescriptionInput((event.target as HTMLTextAreaElement).value)
                }}
            />

            <input
                ref={props.cameraInput}
                class={props.bem('cameraInput')}
                type="file"
                accept="image/*"
                capture="environment"
                multiple
                onChange={props.onFileChange}
            />

            {
                props.imageList.length
                    ? (
                            <div class={props.bem('photoGrid')}>
                                {
                                    props.imageList.map((item, index) => (
                                        <div class={props.bem('photoItem')} key={`${item.name || 'image'}-${index}`}>
                                            <img
                                                class={props.bem('photoImage')}
                                                src={`${item.url || item.content || ''}`}
                                                alt={`饮食打卡图片${index + 1}`}
                                                onClick={() => props.onPreviewImage(index)}
                                            />
                                            <button class={props.bem('photoDelete')} type="button" onClick={() => props.onDeleteImage(index)}>−</button>
                                        </div>
                                    ))
                                }
                                {
                                    props.canAddImage && (
                                        <button class={props.bem('photoAddButton')} type="button" onClick={props.onOpenCamera}>
                                            <img class={props.bem('cameraIcon')} src={imageCamera} alt="" />
                                            <span class={props.bem('photoAddText')}>拍照打卡</span>
                                        </button>
                                    )
                                }
                            </div>
                        )
                    : (
                            <button class={props.bem('emptyUpload')} type="button" onClick={props.onOpenCamera}>
                                <img class={props.bem('cameraIcon')} src={imageCamera} alt="" />
                                <span class={props.bem('emptyUploadText')}>拍照打卡</span>
                            </button>
                        )
            }
        </div>
    </section>
)

export default DietFormSection
