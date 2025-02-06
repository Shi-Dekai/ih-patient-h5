/**
 *  @description:记录滚动条位置
 *
 * @param { el } 滚动元素dom，类型：数组对象，对象
 *
 *
 */

import { onActivated, ref } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

export const useKeepScroll = (el?: any) => {
    const scrollTop = ref<number[]>([])
    const elArr: HTMLElement[] = [].concat(el).filter(Boolean)
    onActivated(() => {
        elArr.forEach((el, index) => {
            el.scrollTop = scrollTop.value[index]
        })
    })

    onBeforeRouteLeave((to, from, next) => {
        elArr.forEach((el, index) => {
            scrollTop.value[index] = el?.scrollTop ?? 0
        })
        next()
    })
}
