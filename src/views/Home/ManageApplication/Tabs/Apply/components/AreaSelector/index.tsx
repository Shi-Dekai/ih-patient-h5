import type { ExtractPublicPropTypes, PropType } from 'vue'
import type { ApplyAddressValue } from '../../../../types'
import { GpmCascader, GpmField } from '@src/components/UI'
import { usePopup } from '@src/hooks/usePopup'
import { createNamespace } from '@src/utils/create.ts'
import { closeToast, showLoadingToast, showToast } from '@src/utils/toast.ts'
import { areaTreeGet, areaTreeNodeGet } from '@src/views/Home/server.ts'
import { computed, defineComponent, ref } from 'vue'

const [name, bem] = createNamespace('HomeManageApplicationAreaSelector')

interface AreaTreeItem {
    code?: string
    name?: string
    level?: number
    province_name?: string
    province_code?: string
    city_name?: string
    city_code?: string
    county_name?: string
    county_code?: string
    town_name?: string
    town_code?: string
    area_info_list?: AreaTreeItem[]
}

interface CascaderOption extends AreaTreeItem {
    text: string
    value: string
    children?: CascaderOption[]
}

const createEmptyAddressValue = (text = ''): ApplyAddressValue => ({
    text,
    curr_addr_prv_cd: '',
    curr_addr_prv_nm: '',
    curr_addr_cty_cd: '',
    curr_addr_cty_nm: '',
    curr_addr_cnty_cd: '',
    curr_addr_cnty_nm: '',
    curr_addr_twn_cd: '',
    curr_addr_twn_nm: '',
    curr_addr_vlg_cd: '',
    curr_addr_vlg_nm: '',
})

const componentProps = {
    'modelValue': {
        type: Object as PropType<ApplyAddressValue>,
        default: () => createEmptyAddressValue(),
    },
    'label': {
        type: String,
        default: '居住地址',
    },
    'placeholder': {
        type: String,
        default: '请选择居住地址',
    },
    'required': {
        type: Boolean,
        default: false,
    },
    'onUpdate:modelValue': {
        type: Function as PropType<(value: ApplyAddressValue) => void>,
        required: true,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const mapAreaOptions = (list: AreaTreeItem[] = []): CascaderOption[] =>
    list.map(item => ({
        ...item,
        text: item.name || '',
        value: item.code || '',
        children: item.area_info_list?.length ? mapAreaOptions(item.area_info_list) : undefined,
    }))

export const ManageApplicationAreaSelector = defineComponent(
    (props: ComponentProps) => {
        const { Popup: AreaPopup, closePopup, showPopup } = usePopup()
        const options = ref<CascaderOption[]>([])
        const selectedValues = ref<Array<string | number>>([])
        const loaded = ref(false)
        const loading = ref(false)
        const displayValue = computed(() => props.modelValue?.text || '')

        const loadOptions = async () => {
            if (loaded.value || loading.value)
                return

            loading.value = true
            showLoadingToast()

            try {
                const nodeRes = await areaTreeNodeGet({})
                const rootCode = nodeRes?.data?.[0] || nodeRes?.data?.data?.[0]

                if (!rootCode)
                    throw new Error('未获取到地区根节点')

                const areaRes = await areaTreeGet({
                    code: rootCode,
                })

                const areaList = Array.isArray(areaRes?.data)
                    ? areaRes.data
                    : Array.isArray(areaRes?.data?.data)
                        ? areaRes.data.data
                        : Array.isArray(areaRes)
                            ? areaRes
                            : []

                options.value = mapAreaOptions(areaList)
                loaded.value = true
            } catch {
                showToast({ message: '地区数据加载失败，请稍后重试' })
            } finally {
                loading.value = false
                closeToast()
            }
        }

        const getAddressValue = (selectedOptions: CascaderOption[]): ApplyAddressValue => {
            const lastOption = selectedOptions[selectedOptions.length - 1]

            return {
                text: selectedOptions.map(option => option.text).filter(Boolean).join('/'),
                curr_addr_prv_cd: `${lastOption?.province_code || ''}`,
                curr_addr_prv_nm: lastOption?.province_name || '',
                curr_addr_cty_cd: `${lastOption?.city_code || ''}`,
                curr_addr_cty_nm: lastOption?.city_name || '',
                curr_addr_cnty_cd: `${lastOption?.county_code || ''}`,
                curr_addr_cnty_nm: lastOption?.county_name || '',
                curr_addr_twn_cd: `${lastOption?.town_code || ''}`,
                curr_addr_twn_nm: lastOption?.town_name || '',
                curr_addr_vlg_cd: `${lastOption?.code || ''}`,
                curr_addr_vlg_nm: lastOption?.name || '',
            }
        }

        const handleOpen = async () => {
            await loadOptions()
            if (options.value.length) {
                showPopup()
            }
        }

        return () => (
            <>
                <GpmField
                    class={['homeManageApplication__field', bem('field')]}
                    required={props.required}
                    readonly
                    clickable
                    isLink
                    inputAlign="right"
                    label={props.label}
                    modelValue={displayValue.value}
                    placeholder={props.placeholder}
                    onClick={handleOpen}
                />

                <AreaPopup position="bottom" round class={bem('popup')}>
                    <GpmCascader
                        title="选择地区"
                        options={options.value}
                        modelValue={selectedValues.value}
                        placeholder="请选择"
                        onClose={closePopup}
                        onUpdate:modelValue={value => selectedValues.value = value}
                        onFinish={({ selectedOptions, value }: { selectedOptions: CascaderOption[], value: Array<string | number> }) => {
                            selectedValues.value = value
                            props['onUpdate:modelValue'](getAddressValue(selectedOptions))
                            closePopup()
                        }}
                    />
                </AreaPopup>
            </>
        )
    },
    { name, props: componentProps },
)

export default ManageApplicationAreaSelector
