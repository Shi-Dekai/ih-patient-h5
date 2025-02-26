import type { ExtractPublicPropTypes } from 'vue'
import outpatientEmptyImage from '@src/assets/medicalHistory/outpatient_empty.png'
import { GpmCol, GpmEmpty, GpmLoading, GpmRow, GpmSticky } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('outpatientList')

const componentProps = {
    loading: Boolean,
    list: {
        type: Array,
        default: () => [],
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const OutpatientList = defineComponent(
    (props: ComponentProps) => {
        return () => (
            <div class={bem()}>
                <GpmSticky>
                    <div class="van-hairline--bottom records-head">
                        <GpmRow gutter="8" class="records-row">
                            <GpmCol span="7" class="records-col records-col-first">药品名称</GpmCol>
                            <GpmCol span="5" class="records-col">规格</GpmCol>
                            <GpmCol span="4" class="records-col">用法</GpmCol>
                            <GpmCol span="4" class="records-col">频次</GpmCol>
                            <GpmCol span="4" class="records-col records-col-last">用量</GpmCol>
                        </GpmRow>
                    </div>
                </GpmSticky>
                {
                    props.loading
                        ? <GpmLoading size="24px" vertical style="margin-top: 20px;">加载中...</GpmLoading>
                        : (
                                <div>
                                    {
                                        props.list!.length === 0
                                            ? <GpmEmpty image={outpatientEmptyImage} description="暂无处方记录" />
                                            : props.list!.map((item, index) => (
                                                    <div class="van-hairline--bottom records-item" key={item.id}>
                                                        <GpmRow gutter="8" class={`records-row ${index % 2 === 0 ? 'gray-row' : ''}`}>
                                                            <GpmCol span="7" class="records-col records-col-first">{item.name}</GpmCol>
                                                            <GpmCol span="5" class="records-col">{item.spec}</GpmCol>
                                                            <GpmCol span="4" class="records-col">{item.supply}</GpmCol>
                                                            <GpmCol span="4" class="records-col">{item.freq}</GpmCol>
                                                            <GpmCol span="4" class="records-col records-col-last">{item.dose}</GpmCol>
                                                        </GpmRow>
                                                    </div>
                                                ))
                                    }
                                </div>
                            )
                }

            </div>
        )
    },
    { name, props: componentProps },
)

export default OutpatientList
