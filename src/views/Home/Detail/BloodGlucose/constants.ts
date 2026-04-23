export const DESCRIPTION_TEXT = '空腹血糖正常参考范围：大于等于3.9且小于6.1mmol/L；餐后血糖正常参考范围：小于7.8mmol/L；入睡前血糖正常参考范围：大于等于3.9且小于7.8mmol/L。'

export const RANGE_PRESET_OPTIONS = [
    { text: '近7天', value: '7' },
    { text: '近30天', value: '30' },
    { text: '近1年', value: '365' },
] as const

export const BLOOD_GLUCOSE_TYPE_OPTIONS = [
    { text: '全部', value: 'all' },
    { text: '空腹血糖', value: 'fbg_sgn_rcd_fbg' },
    { text: '早餐后', value: 'fbg_sgn_rcd_babg' },
    { text: '午餐后', value: 'fbg_sgn_rcd_labg' },
    { text: '晚餐后', value: 'fbg_sgn_rcd_dabg' },
    { text: '餐后', value: 'ppg_sgn_rcd_ppg' },
    { text: '睡前', value: 'hsbg_sgn_rcd_hsbg' },
] as const
