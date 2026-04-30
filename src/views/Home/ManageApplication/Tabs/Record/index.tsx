import type { ExtractPublicPropTypes, PropType } from 'vue'
import type { ApplyRecordItem, RecordFilter, RecordStatus } from '../../types'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'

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
    records: {
        type: Array as PropType<ApplyRecordItem[]>,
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

export const ManageApplicationRecordTab = defineComponent(
    (props: ComponentProps) => {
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
                    {props.records.length
                        ? props.records.map(item => (
                                <article class={['homeManageApplication__recordCard', bem('recordCard')]} key={item.id}>
                                    <div class={['homeManageApplication__recordHead', bem('recordHead')]}>
                                        <strong>{item.createdAt}</strong>
                                        <em
                                            class={[
                                                'homeManageApplication__recordStatus',
                                                `homeManageApplication__recordStatus--${item.status}`,
                                                bem('recordStatus', item.status),
                                            ]}
                                        >
                                            {props.statusTextMap[item.status]}
                                        </em>
                                    </div>
                                    <div class={['homeManageApplication__recordBody', bem('recordBody')]}>
                                        <p class={['homeManageApplication__recordRow', bem('recordRow')]}>
                                            <label>纳管信息：</label>
                                            <span>{item.name}</span>
                                            <i>|</i>
                                            <span>{item.phone}</span>
                                        </p>
                                        <p class={['homeManageApplication__recordRow', bem('recordRow')]}>
                                            <label>备注：</label>
                                            <span>{item.note || '--'}</span>
                                        </p>
                                        {
                                            item.status === 'rejected' && item.rejectReason && (
                                                <div class={['homeManageApplication__rejectReason', bem('rejectReason')]}>
                                                    拒绝原因：
                                                    {item.rejectReason}
                                                </div>
                                            )
                                        }
                                    </div>
                                </article>
                            ))
                        : <div class={['homeManageApplication__empty', bem('empty')]}>暂无申请记录</div>}
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default ManageApplicationRecordTab
