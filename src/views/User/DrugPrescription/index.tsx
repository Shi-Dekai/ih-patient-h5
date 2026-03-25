import type { ExtractPublicPropTypes } from 'vue'
import { GpmDataList } from '@gupo-mobile/ui'
import { GpmSearch } from '@src/components/UI'
import { createNamespace } from '@src/utils/create.ts'
import { getDrugPrescriptionList } from '@src/views/User/DrugPrescription/server.ts'
import { defineComponent, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserDrugPrescription')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const UserDrugPrescription = defineComponent(
    (props: ComponentProps) => {
        const keyword = ref('')

        return () => (
            <div class={bem()}>
                <div class={bem('search')}>
                    <GpmSearch v-model={keyword.value} shape="round" placeholder="请输入药品名称" clearable />
                </div>
                <GpmDataList
                    key={keyword.value}
                    request={getDrugPrescriptionList}
                    requestParams={{ drug_name: keyword.value }}
                    listItem={({ item }) => (
                        <div class={bem('card')}>
                            <div class={bem('card-header')}>{item.drug_name_spec}</div>
                            <div class={bem('card-content')}>
                                <div class={bem('row')}>
                                    <span class={bem('label')}>用法:</span>
                                    <span class={bem('value')}>{item.usage_method}</span>
                                </div>
                                <div class={bem('row')}>
                                    <span class={bem('label')}>用量:</span>
                                    <span class={bem('value')}>{item.dosage}</span>
                                </div>
                                <div class={bem('row')}>
                                    <span class={bem('label')}>频次:</span>
                                    <span class={bem('value')}>{item.frequency}</span>
                                </div>
                                <div class={bem('row')}>
                                    <span class={bem('label')}>开始日期:</span>
                                    <span class={bem('value')}>{item.start_date}</span>
                                </div>
                                <div class={bem('row')}>
                                    <span class={bem('label')}>停药日期:</span>
                                    <span class={bem('value')}>{item.stop_date}</span>
                                </div>
                            </div>
                        </div>
                    )}
                />
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserDrugPrescription
