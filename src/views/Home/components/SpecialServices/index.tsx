import type { ExtractPublicPropTypes } from 'vue'
import fitnessResources from '@src/assets/home/fitness-resources.png'
import manageApplication from '@src/assets/home/manage-application.png'
import weightLossClinic from '@src/assets/home/weight-loss-clinic.png'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('HomeSpecialServices')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const detailRoute = { name: 'HomeSpecialServicesWeightLossClinic' } as const
const manageRoute = { name: 'HomeManageApplication' } as const

const serviceList = [
    {
        name: '减重门诊',
        description: '专业评估指导，助力科学减重',
        image: weightLossClinic,
        route: detailRoute,
    },
    {
        name: '管理申请',
        description: '在线提交申请，开启健康管理',
        image: manageApplication,
        route: manageRoute,
    },
    {
        name: '运动资源',
        description: '精选训练内容，帮助规律运动',
        image: fitnessResources,
        route: detailRoute,
    },
] as const

export const HomeSpecialServices = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <section class={bem()}>
                <div class={bem('grid')}>
                    {
                        serviceList.map(item => (
                            <article
                                class={bem('card', { clickable: !!item.route })}
                                key={item.name}
                                onClick={() => item.route && router.push(item.route)}
                            >
                                <img class={bem('image')} src={item.image} alt={item.name} />
                                <h3 class={bem('name')}>{item.name}</h3>
                                <p class={bem('description')}>{item.description}</p>
                            </article>
                        ))
                    }
                </div>
            </section>
        )
    },
    { name, props: componentProps },
)

export default HomeSpecialServices
