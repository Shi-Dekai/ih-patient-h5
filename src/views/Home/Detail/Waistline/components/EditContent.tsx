import type { GpmUploaderFileListItem } from '@src/components/UI'
import type { RecognizeUploadItem } from '@src/views/Home/Detail/shared/utils/aiRecognize.ts'
import { createNamespace } from '@src/utils/create.ts'
import { ImagePunchSection } from '@src/views/Home/Detail/shared/components/ImagePunchSection.tsx'
import { SingleMetricSummaryCard } from '@src/views/Home/Detail/shared/components/SingleMetricSummaryCard.tsx'

const [, bem] = createNamespace('TaskDetailWaistline')

interface EditContentProps {
    imageList: GpmUploaderFileListItem[]
    currentImage: string
    waistline: string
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
        {/* <ImagePunchSection */}
        {/*    bem={bem} */}
        {/*    imageList={props.imageList} */}
        {/*    currentImage={props.currentImage} */}
        {/*    imageAlt="腰围打卡图片" */}
        {/*    onImageChange={props.onImageChange} */}
        {/*    onImageRecognize={props.onImageRecognize} */}
        {/*    onPreviewImage={props.onPreviewImage} */}
        {/*    onDeleteImage={props.onDeleteImage} */}
        {/* /> */}
        <SingleMetricSummaryCard
            bem={bem}
            title={props.recordTitle}
            descriptionText={props.descriptionText}
            value={props.waistline}
            unit="cm"
            editable
            onClick={props.onOpenEditPopup}
        />
    </>
)

export default EditContent
