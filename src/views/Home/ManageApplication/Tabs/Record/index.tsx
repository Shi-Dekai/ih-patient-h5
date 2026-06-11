import type { ExtractPublicPropTypes } from 'vue'
import type { RecordFilter, RecordStatus } from '../../types'
import { GpmDataList } from '@gupo-mobile/ui'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { manageApplyRecordGet } from '@src/views/Home/server.ts'
import { computed, defineComponent, ref } from 'vue'

const [name, bem] = createNamespace('HomeManageApplicationRecord')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>
const recordFilters: Array<{ key: RecordFilter, label: string }> = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待审核' },
    { key: 'approved', label: '审核通过' },
    { key: 'rejected', label: '审核拒绝' },
]

const statusTextMap: Record<RecordStatus, string> = {
    pending: '待审核',
    approved: '审核通过',
    rejected: '审核拒绝',
}

interface ManageApplyRecordResponseItem {
    id: number
    apply_time?: string
    rsdnt_nm?: string
    slf_tel_no?: string
    apply_remark?: string
    apply_status: 0 | 1 | 9
    audit_remark?: string
}

const statusValueMap: Record<RecordStatus, number> = {
    pending: 0,
    approved: 1,
    rejected: 9,
}

const statusKeyMap: Record<ManageApplyRecordResponseItem['apply_status'], RecordStatus> = {
    0: 'pending',
    1: 'approved',
    9: 'rejected',
}

export const ManageApplicationRecordTab = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        const activeFilter = ref<RecordFilter>('all')
        const requestParams = computed(() => (
            activeFilter.value === 'all'
                ? {}
                : { apply_status: statusValueMap[activeFilter.value] }
        ))

        const getRecordList = async (params: { page_number: number, page_size: number }) => {
            const res = await manageApplyRecordGet({
                ...params,
                ...requestParams.value,
                c_user_id: storeUser.user.account_id,
                name: storeUser.user.real_name,
            })

            return {
                data: {
                    list: res?.data?.results || [],
                    total: res?.data?.total_count || 0,
                },
            }
        }

        return () => (
            <div class={['homeManageApplication__panel', bem('panel')]}>
                <div class={['homeManageApplication__filters', bem('filters')]}>
                    {recordFilters.map(item => (
                        <button
                            key={item.key}
                            class={[
                                'homeManageApplication__filter',
                                { 'homeManageApplication__filter--active': activeFilter.value === item.key },
                                bem('filter', { active: activeFilter.value === item.key }),
                            ]}
                            type="button"
                            onClick={() => activeFilter.value = item.key}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <div class={['homeManageApplication__recordList', bem('recordList')]}>
                    <GpmDataList
                        key={activeFilter.value}
                        request={getRecordList}
                        paginateFieldsName={{ page: 'page_number', size: 'page_size' }}
                        emptyDescription="暂无申请记录"
                        itemKey="id"
                        listItem={({ item }: { item: ManageApplyRecordResponseItem }) => {
                            const status = statusKeyMap[item.apply_status]

                            return (
                                <article class={['homeManageApplication__recordCard', bem('recordCard')]} key={item.id}>
                                    <div class={['homeManageApplication__recordHead', bem('recordHead')]}>
                                        <strong>{item.apply_time || '--'}</strong>
                                        <em
                                            class={[
                                                'homeManageApplication__recordStatus',
                                                `homeManageApplication__recordStatus--${status}`,
                                                bem('recordStatus', status),
                                            ]}
                                        >
                                            {statusTextMap[status]}
                                        </em>
                                    </div>
                                    <div class={['homeManageApplication__recordBody', bem('recordBody')]}>
                                        <p class={['homeManageApplication__recordRow', bem('recordRow')]}>
                                            <label>纳管信息：</label>
                                            <span>{item.rsdnt_nm || '--'}</span>
                                            <i>|</i>
                                            <span>{item.slf_tel_no || '--'}</span>
                                        </p>
                                        <p class={['homeManageApplication__recordRow', bem('recordRow')]}>
                                            <label>备注：</label>
                                            <span>{item.apply_remark || '--'}</span>
                                        </p>
                                        {
                                            status === 'rejected' && item.audit_remark && (
                                                <div class={['homeManageApplication__rejectReason', bem('rejectReason')]}>
                                                    拒绝原因：
                                                    {item.audit_remark}
                                                </div>
                                            )
                                        }
                                    </div>
                                </article>
                            )
                        }}
                    />
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default ManageApplicationRecordTab
