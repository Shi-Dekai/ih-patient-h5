import type { GpmUploaderFileListItem } from '@src/components/UI'
import type { RecognizeUploadItem } from '@src/views/Home/Detail/shared/utils/aiRecognize.ts'
import { createNamespace } from '@src/utils/create.ts'
import { DoubleMetricSummaryCard } from '@src/views/Home/Detail/shared/components/DoubleMetricSummaryCard.tsx'
import { ImagePunchSection } from '@src/views/Home/Detail/shared/components/ImagePunchSection.tsx'

const [, bem] = createNamespace('TaskDetailBloodPressure')

interface EditContentProps {
    imageList: GpmUploaderFileListItem[]
    currentImage: string
    systolicPressure: string
    diastolicPressure: string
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
            imageAlt="血压打卡图片"
            onImageChange={props.onImageChange}
            onImageRecognize={props.onImageRecognize}
            onPreviewImage={props.onPreviewImage}
            onDeleteImage={props.onDeleteImage}
        />
        <DoubleMetricSummaryCard
            bem={bem}
            title="血压记录"
            descriptionText={props.descriptionText}
            leftValue={props.systolicPressure}
            rightValue={props.diastolicPressure}
            unit="mmHg"
            editable
            onClick={props.onOpenEditPopup}
        />
    </>
)

export default EditContent
