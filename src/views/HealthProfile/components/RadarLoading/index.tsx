import type { ExtractPublicPropTypes } from 'vue'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { getNeedScan } from '@src/views/HealthProfile/server.ts'
import { defineComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import './styles.scss'

const componentProps = {
    onDone: {
        type: Function,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const loadingIndex = ref(0)
        const n = ref(0)
        const timer = ref(0)
        const progressBar = ref<HTMLElement>()

        const textMap = [
            { tips: '正在获取您的生命体征监测信息', subTips: '身高、体重、BMI、腰围、心率、运动量、血压、血糖' },
            {
                tips: '正在获取您的公共卫生管理信息',
                subTips: '家医签约信息、血压等级、血糖等级、心理状态、遵医行为、服药依从规律、职业、饮食搭配、吸烟信息、饮酒信息。',
            },
            { tips: '正在获取您的医疗就医信息', subTips: '前三项医疗诊断内容' },
            { tips: '个人健康画像计算中', subTips: '读取完成画像计算生成中' },
        ]

        const needScanGet = async () => {
            showLoadingToast()
            const { data } = await getNeedScan()
            closeToast()
            startProgressStep(data.need_scan === 0)
        }

        const progressStep = () => {
            timer.value = window.setTimeout(() => {
                n.value = Number((n.value + 0.1).toFixed(1))
                if (progressBar.value) {
                    progressBar.value.style.transform = `translateX(${-100 + n.value}%)`
                    if (n.value % 25 === 0) {
                        loadingIndex.value < 3 ? (loadingIndex.value += 1) : props.onDone?.()
                    }
                    if (n.value > 100) return
                    progressStep()
                }
            }, 8)
        }

        const startProgressStep = (skip: boolean) => {
            n.value = 0
            if (skip) {
                n.value = 99
                loadingIndex.value = 3
            }
            progressStep()
        }

        onMounted(() => {
            needScanGet()
        })

        onBeforeUnmount(() => {
            clearTimeout(timer.value)
        })

        return () => (
            <section class="radioLoading">
                <div class="radioLoading-radio">
                    <div class="radioLoading-radio-besom"></div>
                    <div class="radioLoading-radio-dot green"></div>
                    <div class="radioLoading-radio-dot purple"></div>
                    <div class="radioLoading-radio-dot blue"></div>
                    <div class="radioLoading-radio-dot blue small"></div>
                    <div class="radioLoading-radio-dot orange"></div>
                    <div class="radioLoading-radio-dot orange small"></div>
                </div>
                <div class="radioLoading-barInfo">
                    <p class="blue radioLoading-barInfo-item">公共卫生管理</p>
                    <p class="radioLoading-barInfo-item purple">生命体征监测</p>
                    <p class="radioLoading-barInfo-item green">医疗就医</p>
                </div>
                <div class="radioLoading-progress">
                    <p class="radioLoading-progress-tips">
                        ...
                        { textMap[loadingIndex.value].tips }
                        ...
                    </p>
                    <div class="radioLoading-progress-main">
                        <div class="radioLoading-progress-main-bar" ref={progressBar}></div>
                    </div>
                    <p class="radioLoading-progress-tips">{ textMap[loadingIndex.value].subTips }</p>
                </div>
                <p class="radioLoading-bottomTips">隐私信息，承诺不授权不外泄</p>
            </section>
        )
    },
    { name: 'RadarLoading', props: componentProps },
)
