import type { GpmUploaderFileListItem } from '@src/components/UI'
import type { RecognizeUploadItem } from '@src/views/Home/Detail/shared/utils/aiRecognize.ts'
import { createNamespace } from '@src/utils/create.ts'
import { ImagePunchSection } from '@src/views/Home/Detail/shared/components/ImagePunchSection.tsx'
import { SingleMetricSummaryCard } from '@src/views/Home/Detail/shared/components/SingleMetricSummaryCard.tsx'

const [, bem] = createNamespace('TaskDetailBloodGlucose')

interface EditContentProps {
    imageList: GpmUploaderFileListItem[]
    currentImage: string
    bloodGlucose: string
    recordTitle: string
    descriptionText: string
    onImageChange: (files: GpmUploaderFileListItem[]) => void
    onImageRecognize: (file?: RecognizeUploadItem) => void
    onPreviewImage: () => void
    onDeleteImage: () => void
    onOpenEditPopup: () => void
}

export const EditContent = (props: EditContentProps) => (
    <>
        <ImagePunchSection
            bem={bem}
            imageList={props.imageList}
            currentImage={props.currentImage}
            imageAlt="血糖打卡图片"
            onImageChange={props.onImageChange}
            onImageRecognize={props.onImageRecognize}
            onPreviewImage={props.onPreviewImage}
            onDeleteImage={props.onDeleteImage}
        />
        <SingleMetricSummaryCard
            bem={bem}
            title={props.recordTitle}
            descriptionText={props.descriptionText}
            value={props.bloodGlucose}
            unit="mmol/L"
            editable
            onClick={props.onOpenEditPopup}
        />
    </>
)

export default EditContent
