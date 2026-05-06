import type { ExtractPublicPropTypes, PropType } from 'vue'
import type { RecordFilter, RecordStatus } from '../../types'
import { GpmDataList } from '@gupo-mobile/ui'
import { createNamespace } from '@src/utils/create.ts'
import { manageApplyRecordGet } from '@src/views/Home/server.ts'
import { computed, defineComponent } from 'vue'

const [name, bem] = createNamespace('HomeManageApplicationRecord')

const componentProps = {
    filters: {
        type: Array as PropType<Array<{ key: RecordFilter, label: string }>>,
        required: true,
    },
    activeFilter: {
        type: String as PropType<RecordFilter>,
        required: true,
    },
    statusTextMap: {
        type: Object as PropType<Record<RecordStatus, string>>,
        required: true,
    },
    onFilterChange: {
        type: Function as PropType<(value: RecordFilter) => void>,
        required: true,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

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
        const requestParams = computed(() => (
            props.activeFilter === 'all'
                ? {}
                : { apply_status: statusValueMap[props.activeFilter] }
        ))

        const getRecordList = async (params: { page_number: number, page_size: number }) => {
            const res = await manageApplyRecordGet({
                ...params,
                ...requestParams.value,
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
                    {props.filters.map(item => (
                        <button
                            key={item.key}
                            class={[
                                'homeManageApplication__filter',
                                { 'homeManageApplication__filter--active': props.activeFilter === item.key },
                                bem('filter', { active: props.activeFilter === item.key }),
                            ]}
                            type="button"
                            onClick={() => props.onFilterChange(item.key)}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                <div class={['homeManageApplication__recordList', bem('recordList')]}>
                    <GpmDataList
                        key={props.activeFilter}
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
                                            {props.statusTextMap[status]}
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
