export const hasValueObject = (value?: Record<string, any> | null) => Boolean(value && Object.keys(value).length)

export const sanitizeDecimalInput = (value: string) => value
    .replace(/[^\d.]/g, '')
    .replace(/\.(?=.*\.)/g, '')

export const sanitizeIntegerInput = (value: string) => value.replace(/\D/g, '')
