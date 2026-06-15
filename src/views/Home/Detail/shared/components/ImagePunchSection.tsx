import type { GpmUploaderFileListItem } from '@src/components/UI'
import type { RecognizeUploadItem } from '@src/views/Home/Detail/shared/utils/aiRecognize.ts'
import imageCamera from '@src/assets/home/blood-camera.png'
import imagePhotograph from '@src/assets/home/blood-photograph.png'
import { GpmUploader } from '@src/components/UI'

interface ImagePunchSectionProps {
    bem: (element?: string, mods?: Record<string, boolean>) => string
    imageList: GpmUploaderFileListItem[]
    currentImage: string
    imageAlt: string
    onImageChange: (files: GpmUploaderFileListItem[]) => void
    onImageRecognize: (file?: RecognizeUploadItem) => void
    onPreviewImage: () => void
    onDeleteImage: () => void
}

export const ImagePunchSection = (props: ImagePunchSectionProps) => (
    <>
        <div class={props.bem('sectionHeader')}>
            <div class={props.bem('sectionHeaderLeft')}>
                <span class={props.bem('sectionTitle')}>拍照打卡</span>
                <img width="57" height="22" src={imagePhotograph} alt="" />
            </div>
        </div>

        {
            props.currentImage
                ? (
                        <div class={props.bem('imageRow')}>
                            <div class={props.bem('imageThumbWrap')}>
                                <img class={props.bem('imageThumb')} src={props.currentImage} alt={props.imageAlt} onClick={props.onPreviewImage} />
                                <button class={props.bem('deleteButton')} type="button" onClick={props.onDeleteImage}>×</button>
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
                            class={props.bem('uploadTrigger')}
                            after-read={props.onImageRecognize}
                        >
                            <div class={props.bem('uploadPanel')}>
                                <img width="21" height="18" src={imageCamera} alt="" />
                                <div class={props.bem('uploadPanelText')}>拍照打卡</div>
                            </div>
                        </GpmUploader>
                    )
        }
    </>
)

export default ImagePunchSection
