export const DESCRIPTION_TEXT = '血糖居家自测要注意这些事：正常参考范围要牢记：空腹应在3.9~6.1mmol/L，餐后2小时血糖需低于7.8mmol/L，超出范围建议即使咨询医生； 测量前要做好准备：晨起空腹测量最佳，采血前用温水洗手并擦干，避免酒精残留影响结果；采血时，轻轻挤压手指两侧，取第一滴血弃去，用第二滴血检测，避免用力过度导致组织液混入。测量后及时记录数值，方便医生参考。 '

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
