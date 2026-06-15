import type { GpmUploaderFileListItem } from '@src/components/UI'
import type { RecognizeUploadItem } from '@src/views/Home/Detail/shared/utils/aiRecognize.ts'
import { createNamespace } from '@src/utils/create.ts'
import { ImagePunchSection } from '@src/views/Home/Detail/shared/components/ImagePunchSection.tsx'
import { SingleMetricSummaryCard } from '@src/views/Home/Detail/shared/components/SingleMetricSummaryCard.tsx'

const [, bem] = createNamespace('TaskDetailWeight')

interface EditContentProps {
    imageList: GpmUploaderFileListItem[]
    currentImage: string
    weight: string
    bodyFat: string
    onImageChange: (files: GpmUploaderFileListItem[]) => void
    onImageRecognize: (file?: RecognizeUploadItem) => void
    onPreviewImage: () => void
    onDeleteImage: () => void
    onOpenWeightEdit: () => void
    onOpenBodyFatEdit: () => void
    weightRecordTitle: string
    bodyFatRecordTitle: string
    weightDescriptionText: string
    bodyFatDescriptionText: string
}

export const EditContent = (props: EditContentProps) => (
    <>
        <ImagePunchSection
            bem={bem}
            imageList={props.imageList}
            currentImage={props.currentImage}
            imageAlt="体重体脂打卡图片"
            onImageChange={props.onImageChange}
            onImageRecognize={props.onImageRecognize}
            onPreviewImage={props.onPreviewImage}
            onDeleteImage={props.onDeleteImage}
        />
        <SingleMetricSummaryCard bem={bem} title={props.weightRecordTitle} descriptionText={props.weightDescriptionText} value={props.weight} unit="kg" editable onClick={props.onOpenWeightEdit} />
        <SingleMetricSummaryCard bem={bem} title={props.bodyFatRecordTitle} descriptionText={props.bodyFatDescriptionText} value={props.bodyFat} unit="%" editable onClick={props.onOpenBodyFatEdit} />
    </>
)

export default EditContent
