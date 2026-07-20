export const RECORD_TITLE = '脉搏血氧饱和度'
export const TREND_TITLE = '血氧SPO₂'
export const DESCRIPTION_TEXT = '成人静息状态下血氧饱和度通常不低于95%，慢阻肺患者请遵医嘱关注目标范围。'
export const ALERT_TEXT = '您本次血氧（SpO₂）偏低，请及时就医'

export const NOTICE_LIST = [
    {
        title: '测量前',
        content: '静坐休息 5 分钟，不走路、不喘气、不抽烟；手部保暖，手脚冰凉会偏低。',
    },
    {
        title: '测量姿势',
        content: '手臂平放与心脏同高，手指夹紧探头，全程不动、不说话、不憋气。',
    },
    {
        title: '慢阻肺专属禁忌',
        content: '不要追求血氧冲到 98% 以上，维持 90%–94% 即可；高氧反而抑制呼吸。',
    },
    {
        title: '时段规律',
        content: '按管理要求（如晨起、活动后）等固定时间监测，数据更有参考性。',
    },
] as const

export const RANGE_PRESET_OPTIONS = [
    { text: '近7天', value: '7' },
    { text: '近30天', value: '30' },
    { text: '近1年', value: '365' },
] as const

export const SPO_METRIC_TYPE = 'exam_analysis_clin_assess_spo'
