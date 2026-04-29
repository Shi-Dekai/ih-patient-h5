import type { ExtractPublicPropTypes } from 'vue'
import { GpmTextTrim } from '@gupo-mobile/ui'
import bannerImage from '@src/assets/home/weight-loss-clinic-banner.png'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('HomeSpecialServicesPage')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const serviceList = [
    {
        name: '乐刻运动中心',
        address: '浙江省台州市玉环市玉城街道长乐路18号',
        introduction: '玉环市人民医院减重门诊由内分泌科、营养科、减重外科多学科专家联合坐诊玉环，为超重、肥胖及相关代谢异常人群提供专业评估、营养指导、运动干预和规范化随访服务。',
        image: bannerImage,
    },
    {
        name: '玉环市中心医院-减重门诊',
        address: '浙江省台州市玉环市玉城街道长乐路1863号',
        introduction: '门诊围绕体重管理、慢病共管和生活方式重塑开展综合服务，支持饮食评估、运动处方、并发症筛查与长期管理，帮助患者更科学地建立减重节奏。',
        image: bannerImage,
    },
] as const

export const HomeSpecialServicesPage = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <section class={bem()}>
                <div class={bem('list')}>
                    {
                        serviceList.map(item => (
                            <article class={bem('card')} key={item.name}>
                                <img class={bem('image')} src={item.image} alt={item.name} />
                                <h3 class={bem('name')}>{item.name}</h3>
                                <p class={bem('address')}>
                                    <span class={bem('label')}>地址：</span>
                                    <span>{item.address}</span>
                                </p>
                                <div class={bem('divider')} />
                                <div class={bem('intro')}>
                                    <GpmTextTrim
                                        text={`机构介绍：${item.introduction}`}
                                        lineClamp={2}
                                        spread="展开"
                                        close="收起"
                                        btnColor="#4E4EFE"
                                        showIcon={false}
                                    />
                                </div>
                            </article>
                        ))
                    }
                </div>
            </section>
        )
    },
    { name, props: componentProps },
)

export default HomeSpecialServicesPage
