import type { GpmUploaderFileListItem } from '@src/components/UI'
import imageCamera from '@src/assets/home/blood-camera.png'
import imagePhotograph from '@src/assets/home/blood-photograph.png'
import { GpmUploader } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { IconCustom } from 'gupo-icons-vue3'

const [, bem] = createNamespace('TaskDetailBloodGlucose')

interface EditContentProps {
    imageList: GpmUploaderFileListItem[]
    currentImage: string
    bloodGlucose: string
    recordTitle: string
    descriptionText: string
    onImageChange: (files: GpmUploaderFileListItem[]) => void
    onImageRecognize: () => void
    onPreviewImage: () => void
    onDeleteImage: () => void
    onOpenEditPopup: () => void
}

export const EditContent = (props: EditContentProps) => (
    <>
        <div class={bem('sectionHeader')}>
            <div class={bem('sectionHeaderLeft')}>
                <span class={bem('sectionTitle')}>拍照打卡</span>
                <img width="57" height="22" src={imagePhotograph} alt="" />
            </div>
        </div>

        {
            props.currentImage
                ? (
                        <div class={bem('imageRow')}>
                            <div class={bem('imageThumbWrap')}>
                                <img class={bem('imageThumb')} src={props.currentImage} alt="血糖打卡图片" onClick={props.onPreviewImage} />
                                <button class={bem('deleteButton')} type="button" onClick={props.onDeleteImage}>×</button>
                            </div>
                        </div>
                    )
                : (
                        <GpmUploader
                            modelValue={props.imageList}
                            onUpdate:modelValue={props.onImageChange}
                            maxCount={1}
                            accept="image/*"
                            capture="camera"
                            preview-image={false}
                            class={bem('uploadTrigger')}
                            after-read={props.onImageRecognize}
                        >
                            <div class={bem('uploadPanel')}>
                                <img width="21" height="18" src={imageCamera} alt="" />
                                <div class={bem('uploadPanelText')}>拍照打卡</div>
                            </div>
                        </GpmUploader>
                    )
        }

        <div class={bem('summaryCard')} onClick={props.onOpenEditPopup}>
            <div class={bem('summaryCardHeader')}>
                <div class={bem('summaryCardTitle')}>
                    <span class={bem('summaryRequired')}>*</span>
                    <span>{props.recordTitle}</span>
                    <span class={bem('recordInfo')}>i</span>
                </div>
                <strong class={bem('summaryCardValue')}>
                    <IconCustom icon="task/blood-edit" style="margin-right: 8px" />
                    {props.bloodGlucose || '--'}
                    <small>mmol/L</small>
                </strong>
            </div>
            <p class={bem('summaryCardText')}>{props.descriptionText}</p>
        </div>
    </>
)

export default EditContent
