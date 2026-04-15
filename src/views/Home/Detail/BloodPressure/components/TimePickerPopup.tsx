import { createNamespace } from '@src/utils/create.ts'
import { TimePickerPopup as SharedTimePickerPopup } from '@src/views/Home/Detail/shared/components/TimePickerPopup.tsx'

const [, bem] = createNamespace('TaskDetailBloodPressure')

export const TimePickerPopup = (props: { show: boolean, modelValue: number[], onClose: () => void, onConfirm: (value: number[]) => void }) => (
    <SharedTimePickerPopup {...props} bem={bem} />
)

export default TimePickerPopup
