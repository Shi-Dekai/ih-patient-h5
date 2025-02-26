import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GpmNoticeBar } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import FamilyItem from '@src/views/Family/components/FamilyItem'
import { computed, defineComponent, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('familyList')

const componentProps = {
    onlySelect: Boolean,
    hideNotice: Boolean,
    request: Function,
    defaultCurrent: Object,
    multipleSelect: Boolean,
    isFilterMe: Boolean,
    showTag: Boolean,
    disableSelect: {
        type: Array,
        default: () => [],
    },
    uniqueKey: {
        type: String,
        default: 'really_account_id',
    },
    extraParams: Object,
    options: Array,
    validateItemClick: Function,
    onItemClick: Function,
    onItemEdit: Function,
    onItemUnbind: Function,
    onList: Function,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const FamilyList = defineComponent(
    (props: ComponentProps) => {
        const familyList = ref([])
        const currentSelect = ref('')
        const storeUser = useStoreUser()

        const defaultCurrentAccountId = computed(() => {
            return props.defaultCurrent?.[props.uniqueKey]
        })

        const isDisabled = (item) => {
            return !![].concat(props.disableSelect).find(v => v[props.uniqueKey] === item[props.uniqueKey])
        }

        const handleItemClick = (item) => {
            props.validateItemClick?.(item)
            if (isDisabled(item)) return
            if (props.multipleSelect) {
                currentSelect.value = currentSelect.value || []
                currentSelect.value = currentSelect.value.find(v => v[props.uniqueKey] === item[props.uniqueKey])
                    ? currentSelect.value.filter(v => v[props.uniqueKey] !== item[props.uniqueKey])
                    : currentSelect.value.concat(item)
            } else {
                currentSelect.value = item
            }
            props.onItemClick?.(item, currentSelect.value)
        }

        const filterMe = (data) => {
            return data.filter(v => (props.isFilterMe ? v[props.uniqueKey] !== storeUser.user.account_id : true))
        }

        const handleList = (data) => {
            familyList.value = data
            props.onList?.(data)
        }

        const getFamilyList = async (params) => {
            const res = await (props.request || getFamilyList)({ ...params, ...props.extraParams })
            return props.request ? res : { data: filterMe(res.data) }
        }

        return () => (
            <div class={bem()}>
                {!props.hideNotice && (
                    <GpmNoticeBar mode="closeable" left-icon="bell">
                        绑定家人，可以代查诊疗记录或家医代续签
                    </GpmNoticeBar>
                )}
                <div class="familyList-main">
                    <GpmDataList request={getFamilyList} hideOverlayLoading onList={handleList}>
                        {{
                            default: ({ item }) => (
                                <FamilyItem
                                    showTag={props.showTag}
                                    class={{
                                        disable: isDisabled(item),
                                        active: !![].concat(currentSelect.value).find(v => v[props.uniqueKey] === item[props.uniqueKey]),
                                        defaultItem: defaultCurrentAccountId.value && defaultCurrentAccountId.value.includes(item[props.uniqueKey]),
                                    }}
                                    item={item}
                                    onlySelect={props.onlySelect}
                                    options={props.options}
                                    onItemClick={handleItemClick}
                                    onItemEdit={event => props.onItemEdit?.(event)}
                                    onItemUnbind={event => props.onItemUnbind?.(event)}
                                />
                            ),
                        }}
                    </GpmDataList>
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default FamilyList
