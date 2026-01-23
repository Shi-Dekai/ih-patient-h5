import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'
import isBetween from 'dayjs/plugin/isBetween'
import relativeTime from 'dayjs/plugin/relativeTime'
import 'dayjs/locale/zh-cn'

dayjs.extend(relativeTime)
dayjs.extend(isBetween)
dayjs.locale('zh-cn')

export function formatTime(options: { format?: string, time?: string | number | Date | Dayjs }): string
export function formatTime(options: { format?: boolean, time?: string | number | Date | Dayjs }): Dayjs
export function formatTime({
    time = dayjs(),
    format = 'YYYY-MM-DD',
}: {
    time?: string | number | Date | Dayjs
    format?: string | boolean
}): string | Dayjs {
    const datetime = dayjs(time || dayjs()).locale('zh-cn')
    return typeof format === 'string' ? datetime.format(format) : datetime
}

export const calculateDayDiff = (startTime: dayjs.ConfigType, endTime: dayjs.ConfigType) => dayjs(startTime).diff(dayjs(endTime), 'day')

export const getCurrentWeekDates = (day?: string | number | Date, weekStart = 0) => {
    const today = dayjs(day) // 当前日期
    const todayDay = today.day() // 获取当前是星期几（0=周日，1=周一，...，6=周六）

    // 计算本周第一天：当前日期 - 偏移天数（偏移量 = 当前星期几 - 一周起始日，负数则加7天）
    const offset = todayDay - weekStart
    const firstDayOfWeek = today.add(offset >= 0 ? -offset : (7 + offset), 'day')

    // 生成本周7天日期（依次累加0-6天）
    const weekDates = []
    for (let i = 0; i < 7; i++) {
        const _day = firstDayOfWeek.add(i, 'day')
        const format = _day.format('YYYY-MM-DD')
        const date = _day.format('D')
        const day = _day.day()
        weekDates.push({ day, format, dayText: ['日', '一', '二', '三', '四', '五', '六'][day], date })
    }

    return weekDates
}

export { dayjs }
