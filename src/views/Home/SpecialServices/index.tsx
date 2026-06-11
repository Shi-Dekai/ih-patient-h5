import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList, GpmTextTrim } from '@gupo-mobile/ui'
import bannerImage from '@src/assets/home/weight-loss-clinic-banner.png'
import { createNamespace } from '@src/utils/create.ts'
import { healthSiteListGet } from '@src/views/Home/server.ts'
import { computed, defineComponent, watch } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('HomeSpecialServicesPage')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

type SiteType = '0' | '1'

interface HealthSiteItem {
    pk_id?: string | number
    id?: string | number
    site_name?: string
    site_address?: string
    image_url?: string
    remark?: string
    create_by?: string
    creator?: string
    create_time?: string
    created_at?: string
    createdAt?: string
}

export const HomeSpecialServicesPage = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()

        const siteType = computed<SiteType>(() => route.query.site_type === '1' ? '1' : '0')
        const pageTitle = computed(() => siteType.value === '1' ? '健身资源' : '减重门诊')

        const getServiceList = async (params: { page_num: number, page_size: number }) => {
            const res = await healthSiteListGet({
                ...params,
                site_type: siteType.value,
            })
            return {
                data: {
                    list: res?.data?.list || [],
                    total: res?.data?.total || 0,
                },
            }
        }

        watch(pageTitle, (title) => {
            document.title = title
        }, { immediate: true })

        return () => (
            <section class={bem()}>
                <GpmDataList
                    key={siteType.value}
                    request={getServiceList}
                    emptyDescription={`暂无${pageTitle.value}`}
                    paginateFieldsName={{ page: 'page_num', size: 'page_size' }}
                    listItem={({ item }: { item: HealthSiteItem }) => (
                        <article class={bem('card')}>
                            <img class={bem('image')} src={item.image_url || bannerImage} alt={item.site_name} />
                            <h3 class={bem('name')}>{item.site_name || '--'}</h3>
                            <p class={bem('address')}>
                                <span class={bem('label')}>地址：</span>
                                <span>{item.site_address || '--'}</span>
                            </p>
                            <div class={bem('divider')} />
                            <div class={bem('intro')}>
                                <GpmTextTrim
                                    text={`机构介绍：${item.remark || '暂无介绍'}`}
                                    lineClamp={2}
                                    spread="展开"
                                    close="收起"
                                    btnColor="#4E4EFE"
                                    showIcon={false}
                                />
                            </div>
                        </article>
                    )}
                />
            </section>
        )
    },
    { name, props: componentProps },
)

export default HomeSpecialServicesPage
