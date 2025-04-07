import type { ExtractPublicPropTypes } from 'vue'
import outpatientEmptyImage from '@src/assets/medicalHistory/outpatient_empty.png'
import { GpmCell, GpmCellGroup, GpmEmpty, GpmIcon, GpmLoading } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('examineList')

const componentProps = {
    list: {
        type: Array,
        default: () => [],
    },
    hasMore: {
        type: Boolean,
        default: true,
    },
    hasUnit: {
        type: Boolean,
        default: true,
    },
    loading: {
        type: Boolean,
    },
    columnTitleLeft: String,
    onItemClick: Function,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const ExamineList = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <>
                {
                    props.loading
                        ? <GpmLoading size="24px" vertical style="padding-top: 20px;">加载中...</GpmLoading>
                        : props.list!.length === 0
                            ? <GpmEmpty image={outpatientEmptyImage} description="暂无记录" />
                            : (
                                    <div class={bem()}>
                                        {props.list![0]?.hospital_name && (
                                            <div class="examineList-header">
                                                <p>
                                                    <label>医院名称：</label>
                                                    {props.list![0].hospital_name}
                                                </p>
                                                <p>
                                                    <label>报告时间：</label>
                                                    {props.list![0].time}
                                                </p>
                                            </div>
                                        )}
                                        <div class="examineList-detail">
                                            <div class="examineList-detail-header">
                                                <span>{props.columnTitleLeft || '项目名称'}</span>
                                                <span>结果</span>
                                            </div>
                                            <GpmCellGroup class="examineList-detail-main">
                                                {props.list!.map((item, index) => (
                                                    <GpmCell
                                                        // title={(
                                                        //     <>
                                                        //         <div class="textMain">{item.name || item.xmmc || '-'}</div>
                                                        //         {props.hasUnit && (
                                                        //             <div class="textDes">
                                                        //                 参考范围：
                                                        //                 {item.value_range || '-'}
                                                        //             </div>
                                                        //         )}
                                                        //     </>
                                                        // )}
                                                        key={index}
                                                        onClick={() => props.onItemClick?.(item)}
                                                        v-slots={{
                                                            title: () => (
                                                                <>
                                                                    <div class="textMain">{item.name || item.xmmc || '-'}</div>
                                                                    {props.hasUnit && (
                                                                        <div class="textDes">
                                                                            参考范围：
                                                                            {item.value_range || '-'}
                                                                        </div>
                                                                    )}
                                                                </>
                                                            ),
                                                            default: () => (
                                                                <>
                                                                    <div class="textMain">
                                                                        {item.status === 'lower' && <GpmIcon name="down" color="blue" />}
                                                                        {item.status === 'lowest' && (
                                                                            <>
                                                                                <GpmIcon name="down" color="blue" />
                                                                                <GpmIcon name="down" color="blue" />
                                                                            </>
                                                                        )}
                                                                        {item.status === 'heighten' && <GpmIcon name="down" color="red" style="transform: rotate(180deg);" />}
                                                                        {item.status === 'highest' && (
                                                                            <>
                                                                                <GpmIcon name="down" color="red" style="transform: rotate(180deg);" />
                                                                                <GpmIcon name="down" color="red" style="transform: rotate(180deg);" />
                                                                            </>
                                                                        )}
                                                                        {(item.value || item.result || '-').toString() || '-'}
                                                                        {props.hasMore && <IconCustom class="textMain-icon" icon="right" />}
                                                                    </div>
                                                                    {props.hasUnit && (
                                                                        <div class="textDes">
                                                                            单位：
                                                                            {item.unit || '-'}
                                                                        </div>
                                                                    )}
                                                                </>
                                                            ),
                                                        }}
                                                    >
                                                    </GpmCell>
                                                ))}
                                            </GpmCellGroup>
                                        </div>
                                    </div>
                                )
                }
            </>
        )
    },
    { name, props: componentProps },
)

export default ExamineList
