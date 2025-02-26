import type { ExtractPublicPropTypes } from 'vue'
import { GpmCheckbox } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { GENDER } from '@src/utils/dict.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('familyItem')

const componentProps = {
    onlySelect: Boolean,
    options: {
        type: Array,
        default: () => ['unbind', 'edit'],
    },
    showOptions: {
        type: Boolean,
        default: true,
    },
    showTag: Boolean,
    item: {
        type: Object,
        default: () => ({}),
    },
    onItemClick: Function,
    onItemUnbind: Function,
    onItemEdit: Function,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const FamilyItem = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()

        const handleItemClick = () => {
            props.onItemClick?.(props.item)
        }

        const handleItemUnbind = () => {
            props.onItemUnbind?.(props.item)
        }

        const handleItemEdit = () => {
            props.onItemEdit?.(props.item)
        }

        return () => (
            <div class={bem()} onClick={handleItemClick}>
                {props.onlySelect && <GpmCheckbox shape="square" class="familyCheckbox" />}
                {props.showTag && (
                    <p class="familyTag">{props.item?.is_unbind === 1 ? '已解绑' : '生效中'}</p>
                )}
                <div class="familyItem-header">
                    <em>{props.item?.relation_name}</em>
                    <span>
                        {GENDER.label[props.item?.sex as keyof typeof GENDER.label]}
                        {' '}
                        {props.item?.age}
                        岁
                    </span>
                    {props.item?.relation_type_name && <p class="userTag">{props.item?.relation_type_name}</p>}
                </div>
                <div class="familyItem-content">
                    <div class="familyItem-content-item">
                        <label>
                            <em>身份证号</em>
                            ：
                        </label>
                        {props.item?.relation_account_id}
                    </div>
                    <div class="familyItem-content-item">
                        <label>
                            <em>手机号</em>
                            ：
                        </label>
                        <div>
                            {props.item?.relation_phone || '暂无'}
                            {!props.item?.relation_phone && (
                                <p class="tips">建议您完善家人的手机号，以免影响您使用服务。</p>
                            )}
                        </div>
                    </div>
                    {props.item?.bind_time && (
                        <div class="familyItem-content-item">
                            <label>
                                <em>绑定时间</em>
                                ：
                            </label>
                            <div>{props.item?.bind_time}</div>
                        </div>
                    )}
                    {props.item?.unbind_time && (
                        <div class="familyItem-content-item">
                            <label>
                                <em>解绑时间</em>
                                ：
                            </label>
                            <div>{props.item?.unbind_time}</div>
                        </div>
                    )}
                    {typeof props.item?.is_zl_family !== 'undefined' && (
                        <p class="userTag">{props.item?.bind_source_type ? '自动同步' : '手动新增'}</p>
                    )}
                </div>
                {props.showOptions && !props.onlySelect && storeUser.user.account_id !== props.item?.really_account_id && props.item?.is_unbind !== 1 && (
                    <div class="familyItem-options">
                        {props.options?.includes('unbind') && (
                            <div onClick={handleItemUnbind}>
                                <IconCustom icon="family-delete" />
                                <span>解绑</span>
                            </div>
                        )}
                        {props.options?.includes('edit') && (
                            <div onClick={handleItemEdit}>
                                <IconCustom icon="family-edit" />
                                <span>编辑</span>
                            </div>
                        )}
                    </div>
                )}
            </div>
        )
    },
    { name, props: componentProps },
)

export default FamilyItem
