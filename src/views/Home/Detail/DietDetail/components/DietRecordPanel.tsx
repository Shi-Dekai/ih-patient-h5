import type { DietRecordData } from '../utils'
import ingredientExplain from '@src/assets/task/ingredient-explain.png'

interface DietRecordPanelProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    record: DietRecordData
    onPreviewImage: (index: number) => void
}

export const DietRecordPanel = (props: DietRecordPanelProps) => (
    <section class={props.bem('panelCard')}>
        <div class={props.bem('panelHeader')}>
            <span class={props.bem('panelTitle', { record: true })}>打卡菜品</span>
            {props.record.punchTime ? <span class={props.bem('panelTime')}>{props.record.punchTime}</span> : null}
        </div>

        <div class={props.bem('recordBody')}>
            <div class={props.bem('recordFoodList')}>
                {
                    props.record.foods.map((item, index) => (
                        <div class={props.bem('recordFoodItem')} key={`${item.title}-${index}`}>
                            <div class={props.bem('recordFoodThumb')}>
                                <img class={props.bem('recordFoodImage')} src={item.image} alt={item.title} />
                            </div>
                            <div class={props.bem('recordFoodContent')}>
                                <div class={props.bem('recordFoodTitle')}>
                                    <span class={props.bem('recordFoodTitleText')}>{item.title}</span>
                                    {item.amountText ? <span class={props.bem('recordFoodAmount')}>{item.amountText}</span> : null}
                                </div>
                                <div class={props.bem('recordFoodDesc')}>{item.desc || '已添加到本次饮食打卡'}</div>
                            </div>
                        </div>
                    ))
                }
            </div>

            <div class={props.bem('recordSectionTitle')}>
                <img class={props.bem('recordSectionIcon')} src={ingredientExplain} alt="菜品说明" />
                <span>菜品说明</span>
            </div>
            <div class={props.bem('recordDescription')}>{props.record.description || '-'}</div>

            {
                props.record.images.length
                    ? (
                            <div class={props.bem('recordPhotos')}>
                                {
                                    props.record.images.map((image, index) => (
                                        <button
                                            class={props.bem('recordPhotoButton')}
                                            type="button"
                                            key={`${image}-${index}`}
                                            onClick={() => props.onPreviewImage(index)}
                                        >
                                            <img class={props.bem('recordPhotoImage')} src={image} alt={`饮食打卡图片${index + 1}`} />
                                        </button>
                                    ))
                                }
                            </div>
                        )
                    : null
            }
        </div>
    </section>
)

export default DietRecordPanel
