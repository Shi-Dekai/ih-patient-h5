import type { ExtractPublicPropTypes } from 'vue'
import { GpmLoading } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { showToast } from '@src/utils/toast'
import { getMedicalHistoryData } from '@src/views/MedicalHistory/server.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onMounted, ref, watch } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('checkImagesViewer')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const CheckImagesViewer = defineComponent(
    (props: ComponentProps) => {
        const imgs = ref([])
        const imgHeight = ref(0)
        const imgWidth = ref(0)
        const load_percent = ref(0)
        const load_num = ref(0)
        const current_index = ref(0)
        const active_action = ref('scroll')
        const lastTouches = ref([])
        const currentTouches = ref([])
        const touches = ref(new Map())
        const t = ref(null)
        const transform = ref({
            left: 0,
            top: 0,
            scale: 1,
        })

        const imgs_count = computed(() => imgs.value.length)
        const current_img = computed(() => imgs.value[current_index.value])
        const transform_style = computed(() => ({
            transform: `translate(${transform.value.left}px,${transform.value.top}px) scale(${transform.value.scale})`,
        }))

        watch(() => load_num.value, (val) => {
            load_percent.value = ((val / imgs_count.value) * 100).toFixed(2)
        })

        const loadData = async () => {
            const { data } = await getMedicalHistoryData({
                type: `dicom/image-list`,
                method: 'get',
                hid: router.currentRoute.value.query.hid,
                dicom_id: router.currentRoute.value.query.dicom_id,
                series_id: router.currentRoute.value.query.series_id,
            })
            imgs.value = (data?.url || []).map(v => data.base_url + v)
            load_imgs()
        }

        const load_imgs = () => {
            const count = imgs.value.length
            for (let a = 0; a < count; a++) {
                const img = new Image()
                img.crossOrigin = 'Anonymous'
                img.src = imgs.value[a]
                img.onerror = () => {
                    load_num.value++
                }
                img.onload = () => {
                    load_num.value++
                }
            }
        }

        const touchStart = (e) => {
            for (const t of [...e.changedTouches]) {
                const touch = {
                    id: t.identifier,
                    sx: t.pageX,
                    sy: t.pageY,
                    lx: t.pageX,
                    ly: t.pageY,
                    x: t.pageX,
                    y: t.pageY,
                }
                if (!touches.value.has(touch.id)) {
                    touches.value.set(touch.id, touch)
                }
            }
            if (transform.value.scale === 1) {
                imgHeight.value = document.querySelector('.img')?.getBoundingClientRect().height
                imgWidth.value = document.querySelector('.img')?.getBoundingClientRect().width
            }
        }

        const touchMove = (e) => {
            e.preventDefault()
            for (const t of [...e.targetTouches]) {
                if (touches.value.has(t.identifier)) {
                    const current = touches.value.get(t.identifier)
                    const step = 10
                    if (Math.abs(t.pageY - current.y) > step || Math.abs(t.pageX - current.x) > step) {
                        if (Math.abs(t.pageY - current.y) > step) {
                            if (active_action.value === 'scroll') {
                                current.lx = current.x
                                current.ly = current.y
                                current.x = t.pageX
                                current.y = t.pageY
                            }
                            change_index()
                        }
                        current.lx = current.x
                        current.ly = current.y
                        current.x = t.pageX
                        current.y = t.pageY
                        change_move_scale()
                    }
                }
            }
        }

        const touchEnd = (e) => {
            for (const t of [...e.changedTouches]) {
                if (touches.value.has(t.identifier)) {
                    touches.value.delete(t.identifier)
                }
            }
        }

        const change_move_scale = () => {
            if (active_action.value !== 'move') {
                return
            }
            if (touches.value.size === 2) {
                const touch1 = [...touches.value.values()][0]
                const touch2 = [...touches.value.values()][1]
                const dis1 = Math.sqrt((touch1.lx - touch2.lx) ** 2 + (touch1.ly - touch2.ly) ** 2)
                const dis2 = Math.sqrt((touch1.x - touch2.x) ** 2 + (touch1.y - touch2.y) ** 2)
                const dispan = dis2 - dis1
                let scale = (transform.value.scale += (dispan / 2) * 0.005)
                if (scale < 0.5) {
                    scale = 0.5
                }
                transform.value.scale = scale
            }

            if (touches.value.size < 2) {
                const touch = [...touches.value.values()][0]
                transform.value.top += touch.y - touch.ly
                transform.value.left += touch.x - touch.lx
            }
        }

        const change_index = (val) => {
            if (active_action.value !== 'scroll') {
                return
            }
            const speed = [...touches.value.values()][0].y - [...touches.value.values()][0].ly
            let step = 1
            if (speed < 0) {
                step = -1
            }
            val = step

            const index = current_index.value + val
            if (index <= 0) {
                return (current_index.value = 0)
            }
            if (index >= imgs_count.value - 1) {
                return (current_index.value = imgs_count.value - 1)
            }

            current_index.value = index
        }

        const change_action = (action) => {
            active_action.value = action
            if (action === 'move') {
                showToast({ message: '单指移动、双指缩放' })
            }
            if (action === 'scroll') {
                showToast({ message: '单指切换' })
            }
            if (action === 'wwwc') {
                showToast({ message: '窗口位置调整' })
            }
        }

        onMounted(() => {
            loadData()
        })

        return () => (
            <div class={bem()}>
                {
                    load_percent.value < 100
                        ? <GpmLoading size="24px" vertical style="margin-top: 20px;">加载中...</GpmLoading>
                        : (
                                <>
                                    <div class="dicom-view-container" onTouchstart={touchStart} onTouchmove={touchMove} onTouchend={touchEnd}>
                                        <img ref="img" src={current_img.value} alt="" style={transform_style.value} />
                                    </div>

                                    <div class="toolbar">
                                        <div class="progress">
                                            <p>&nbsp;</p>
                                            <p>
                                                { current_index.value + 1 }
                                                {' '}
                                                /
                                                {' '}
                                                { imgs_count.value }
                                            </p>
                                            <p>&nbsp;</p>
                                        </div>
                                        <div class={['btn', { active: active_action.value === 'move' }]} onClick={() => change_action('move')}>
                                            <IconCustom icon="medicalHistory/move" />
                                        </div>
                                        <div class={['btn', { active: active_action.value === 'scroll' }]} onClick={() => change_action('scroll')}>
                                            <IconCustom icon="medicalHistory/touch_vertical" />
                                        </div>
                                    </div>

                                    <div class="imgs-hide">
                                        {
                                            imgs.value.map((img, index) => <img src={img} key={index} alt="加载失败" />)
                                        }

                                    </div>
                                </>
                            )
                }

            </div>
        )
    },
    { name, props: componentProps },
)

export default CheckImagesViewer
