import type { GpmUploaderFileListItem } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { showFailToast } from '@src/utils/toast.ts'
import { taskManagerChatSend } from '@src/views/Home/server.ts'

export type RecognizeUploadItem = GpmUploaderFileListItem | GpmUploaderFileListItem[]
export type RecognizeResult = Record<string, unknown>

interface RecognizePunchImageOptions {
    file?: File
    func: string
    text: string
}

const findJsonText = (value: string) => {
    const trimmed = value.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim()
    if (trimmed.startsWith('{') && trimmed.endsWith('}'))
        return trimmed

    const start = trimmed.indexOf('{')
    const end = trimmed.lastIndexOf('}')
    return start >= 0 && end > start ? trimmed.slice(start, end + 1) : trimmed
}

const parseContent = (content: unknown): RecognizeResult | null => {
    if (!content)
        return null

    if (typeof content === 'object')
        return content as RecognizeResult

    if (typeof content !== 'string')
        return null

    try {
        return JSON.parse(findJsonText(content))
    } catch {
        return null
    }
}

const resolveResponseContent = (data: any) => {
    const candidates = [
        data?.response?.content,
        data?.response_data?.response?.content,
        data?.data?.response?.content,
        data?.data?.response_data?.response?.content,
        data?.content,
        data?.data?.content,
    ]

    return candidates.find(value => value)
}

export const getRecognizeUploadFile = (uploadItem?: RecognizeUploadItem, fallbackList?: GpmUploaderFileListItem[]) => {
    const current = Array.isArray(uploadItem) ? uploadItem[0] : uploadItem || fallbackList?.[0]
    return current?.file as File | undefined
}

export const normalizeRecognizeValue = (value: unknown) => {
    const current = `${value ?? ''}`.trim()
    const match = current.match(/-?\d+(?:\.\d+)?/)
    return match?.[0] || ''
}

export const pickRecognizeValue = (data: RecognizeResult | null | undefined, keys: string[]) => {
    if (!data)
        return ''

    for (const key of keys) {
        const value = normalizeRecognizeValue(data[key])
        if (value)
            return value
    }

    return ''
}

export const recognizePunchImage = async (options: RecognizePunchImageOptions) => {
    if (!options.file) {
        showFailToast({ message: '请先上传需要识别的图片' })
        return null
    }

    try {
        const storeUser = useStoreUser()
        const formData = new FormData()
        formData.append('botId', '5')
        formData.append('func', options.func)
        formData.append('text', options.text)
        formData.append('userId', `${storeUser.user.account_id || ''}`)
        formData.append('file', options.file)

        const { data } = await taskManagerChatSend(formData)
        const content = resolveResponseContent(data)
        const result = parseContent(content)

        if (!result)
            showFailToast({ message: '未识别到有效结果，请手动填写' })

        return result
    } catch {
        return null
    }
}
