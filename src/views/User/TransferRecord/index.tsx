import type { ExtractPublicPropTypes } from 'vue'
import type { TransferListItem } from './server'
import { GpmDataList } from '@gupo-mobile/ui'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { getTransferRecordList } from '@src/views/User/TransferRecord/server.ts'
import { getListApplyInfo, getOutReason, getTargetInfo, getText, getTransferStatusClass, getTransferStatusText, getTransferTypeText } from '@src/views/User/TransferRecord/utils.ts'
import { defineComponent } from 'vue'
import { useRouter } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserTransferRecord')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserTransferRecord = defineComponent(
    (props: ComponentProps) => {
        const router = useRouter()
        const storeUser = useStoreUser()

        const handleDetail = (item: TransferListItem) => {
            router.push({
                name: 'TransferRecordDetail',
                query: { id: item.id },
            })
        }

        return () => (
            <div class={bem()}>
                <GpmDataList
                    request={getTransferRecordList}
                    emptyDescription="暂无转诊记录"
                    itemKey="id"
                    listItem={({ item }: { item: TransferListItem }) => (
                        <article class={bem('card')} key={item.id}>
                            <div class={bem('head')}>
                                <strong>{getTransferTypeText(item)}</strong>
                                <em class={bem('status', getTransferStatusClass(item))}>{getTransferStatusText(item)}</em>
                            </div>
                            <div class={bem('body')}>
                                <p class={bem('row')}>
                                    <label>转出原因：</label>
                                    <span>{getOutReason(item)}</span>
                                </p>
                                <p class={bem('row')}>
                                    <label>申请信息：</label>
                                    <span>{getListApplyInfo(item)}</span>
                                </p>
                                <p class={bem('row')}>
                                    <label>申请时间：</label>
                                    <span>{getText(item.apply_time, item.gmt_created)}</span>
                                </p>
                                <p class={bem('row')}>
                                    <label>转往信息：</label>
                                    <span>{getTargetInfo(item)}</span>
                                </p>
                            </div>
                            <button class={bem('action')} type="button" onClick={() => handleDetail(item)}>
                                转诊单
                            </button>
                        </article>
                    )}
                />
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserTransferRecord
