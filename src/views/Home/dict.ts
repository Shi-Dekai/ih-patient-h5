export const TASK_STATUS = {
    PENDING: 0,
    TIMEOUT: 1,
    NOT_NEEDED: 2,
    DOING: 6,
    EXPIRED: 7,
    COMPLETED: 8,
    DELETE: 9,
    label: {
        0: '待执行',
        1: '已超时',
        2: '无需处理',
        6: '执行中',
        7: '已逾期',
        8: '已执行',
        9: '已关闭',
    },
} as const
