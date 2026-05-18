export const extractMealLabel = (remark?: string) => {
    const current = `${remark || ''}`.trim()
    if (!current)
        return ''

    const matched = current.match(/^[^(（]+/)
    return `${matched?.[0] || current}`.trim()
}
