import type { ResidentArchiveColumn, ResidentArchiveSection } from '@src/views/User/HealthArchive/server.ts'
import type { ExtractPublicPropTypes, PropType } from 'vue'
import { GpmEmpty, GpmSkeleton, GpmTab, GpmTabs } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { ArchiveRecordEntry } from '@src/views/User/HealthArchive/components/ArchiveRecordEntry'
import { residentArchiveInfoGet } from '@src/views/User/HealthArchive/server.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserHealthArchive')

const panelProps = {
    section: Object as PropType<ResidentArchiveSection>,
} as const

const componentProps = {} as const

type PanelProps = ExtractPublicPropTypes<typeof panelProps>
type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

type DisplayValue = string | number | Array<string | number>

const EMPTY_TEXT = '--'
const TAG_SEPARATORS = /[、,，；;\n]+/

const isMeaningful = (value: unknown) => {
    if (value === null || value === undefined)
        return false
    if (Array.isArray(value))
        return value.some(item => isMeaningful(item))
    if (typeof value === 'string')
        return !!value.trim()
    return true
}

const normalizeSingleValue = (value: unknown) => {
    if (!isMeaningful(value))
        return EMPTY_TEXT
    return String(value).trim()
}

const getColumnBaseValue = (column: ResidentArchiveColumn): DisplayValue => {
    const variant = column['value.variant']
    const baseValue = isMeaningful(variant) ? variant : column.value

    if (Array.isArray(baseValue)) {
        return baseValue.map(item => normalizeSingleValue(item)).filter(item => item !== EMPTY_TEXT)
    }

    return normalizeSingleValue(baseValue)
}

const withUnit = (value: string | number, unit?: string) => {
    if (!unit || value === EMPTY_TEXT)
        return String(value)
    const valueText = String(value)
    return valueText.endsWith(unit) ? valueText : `${valueText}${unit}`
}

const getColumnValueText = (column: ResidentArchiveColumn) => {
    const baseValue = getColumnBaseValue(column)
    if (Array.isArray(baseValue))
        return baseValue.join('、') || EMPTY_TEXT
    return withUnit(baseValue, column.unit)
}

const getColumnTags = (column: ResidentArchiveColumn) => {
    const metadataTags = (column.metadata || [])
        .map((item) => {
            const variant = item['value.variant']
            return normalizeSingleValue(variant ?? item.label ?? item.name ?? item.value)
        })
        .filter(item => item !== EMPTY_TEXT)

    if (metadataTags.length)
        return metadataTags

    const baseValue = getColumnBaseValue(column)
    if (Array.isArray(baseValue))
        return baseValue

    if (typeof baseValue === 'string' && TAG_SEPARATORS.test(baseValue) && baseValue.length <= 40) {
        return baseValue.split(TAG_SEPARATORS).map(item => item.trim()).filter(Boolean)
    }

    return []
}

const getValueTone = (column: ResidentArchiveColumn) => {
    const level = column.explanation_level || ''
    if (/高|重|偏高|偏低|异常|预警|风险/.test(level))
        return 'warning'
    if (/标准|正常|良好/.test(level))
        return 'healthy'
    return ''
}

const ArchiveSectionPanel = defineComponent(
    (props: PanelProps) => {
        const detailColumns = computed(() => (props.section?.columns || []).filter(column => Number(column._is_show ?? 1) !== 0))

        return () => {
            if (!detailColumns.value.length) {
                return <GpmEmpty description="暂无档案内容" imageSize={96} />
            }

            return (
                <div class={bem('panel')}>
                    {detailColumns.value.map((column, index) => {
                        const tags = getColumnTags(column)
                        const tone = getValueTone(column)
                        const explanationText = normalizeSingleValue(column.explanation)
                        const valueText = getColumnValueText(column)
                        const showTagGroup = tags.length > 1 || (tags.length === 1 && tags[0] !== valueText)

                        return (
                            <section
                                key={column.id || `${column.column}-${index}`}
                                class={bem('section', { tags: showTagGroup })}
                            >
                                {showTagGroup ? (
                                    <>
                                        <div class={bem('section-head')}>
                                            <h3>{column.name}</h3>
                                        </div>
                                        <div class={bem('tagList')}>
                                            {tags.map(tag => (
                                                <span key={`${column.id}-${tag}`} class={bem('tag')}>
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <div class={bem('row')}>
                                        <span class={bem('row-label')}>{column.name}</span>
                                        <div class={bem('row-value', tone ? { [tone]: true } : undefined)}>
                                            <strong>{valueText}</strong>
                                            {explanationText !== EMPTY_TEXT && <em>{explanationText}</em>}
                                        </div>
                                    </div>
                                )}
                            </section>
                        )
                    })}
                </div>
            )
        }
    },
    { name: 'ArchiveSectionPanel', props: panelProps },
)

export const UserHealthArchive = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const storeUser = useStoreUser()
        const loading = ref(true)
        const activeTab = ref('0')
        const sections = ref<ResidentArchiveSection[]>([])

        const currentIdentity = computed(() => {
            const routeAccountId = route.query.account_id || route.query.related_id || route.query.relation_account_id
            const accountId = String(routeAccountId || storeUser.user.account_id || '')
            const phone = String(route.query.phone || storeUser.user.phone || '')
            return {
                accountId,
                phone,
            }
        })

        const requestParams = computed(() => {
            const accountId = currentIdentity.value.accountId
            const phone = currentIdentity.value.phone
            return Object.fromEntries(
                Object.entries({
                    id_crd_no: accountId,
                    relation_account_id: accountId,
                    related_id: accountId,
                    slf_tel_no: phone,
                }).filter(([, value]) => !!value),
            )
        })

        const archiveInfoGet = async () => {
            loading.value = true
            showLoadingToast()
            try {
                const { data } = await residentArchiveInfoGet(requestParams.value)
                sections.value = Array.isArray(data) ? data.filter(item => item?.name) : []
                activeTab.value = sections.value[0]?.id || '0'
            } finally {
                closeToast()
                loading.value = false
            }
        }

        onMounted(() => {
            archiveInfoGet()
        })

        return () => (
            <div class={bem()}>
                {loading.value ? (
                    <div class={bem('loading')}>
                        <GpmSkeleton row={12} loading title />
                    </div>
                ) : sections.value.length ? (
                    <GpmTabs
                        v-model={activeTab.value}
                        sticky
                        swipeable
                        line-width="1.6em"
                        class={bem('tabs')}
                    >
                        {sections.value.map((section, index) => (
                            <GpmTab key={section.id || section.name || index} title={section.name} name={section.id || `${index}`}>
                                <ArchiveSectionPanel section={section} />
                            </GpmTab>
                        ))}
                    </GpmTabs>
                ) : (
                    <div class={bem('empty')}>
                        <GpmEmpty title="暂无健康档案" description="暂未查询到居民档案信息，请稍后再试。" customImg="warn" />
                    </div>
                )}
                {!!sections.value.length && <ArchiveRecordEntry onSaved={archiveInfoGet} />}
            </div>
        )
    },
    { name, props: {} },
)

export default UserHealthArchive
