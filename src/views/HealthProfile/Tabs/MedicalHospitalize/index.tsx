import type {
    MedicalCostAnnualCost,
    MedicalCostCostDetail,
    MedicalCostDetail,
    MedicalHospitalizeList,
} from '@src/views/HealthProfile/server'
import type { ExtractPublicPropTypes } from 'vue'
import imageMedicalHospitalize from '@src/assets/empty/medicalHospitalize.svg'
import { GpmEmpty, GpmPicker, GpmPopup, GpmSkeleton } from '@src/components/UI'
import { DATE_SHORTCUT } from '@src/utils/dict'
import { closeToast, showLoadingToast } from '@src/utils/toast'
import { BubbleTips } from '@src/views/HealthProfile/components/BubbleTips'
import { CustomCard } from '@src/views/HealthProfile/components/CustomCard'
import {
    getMedicalCost,
    getMedicalCostDetail,
    getMedicalHospitalize,
    getMedicalHospitalizeDetail,
} from '@src/views/HealthProfile/server'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const componentProps = {
    typeIndex: {
        type: Number,
        required: true,
    },
    subTitle: String,
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export default defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const costDate = ref({
            value: new Date().getFullYear(),
            visible: false,
            list: [...Array.from({ length: 5 })].map((_, i) => new Date().getFullYear() - i).map(text => ({ text, value: text })),
        })
        const detailVisible = ref(false)
        const record = ref<MedicalHospitalizeList[]>([])
        const medicalCost = ref({})
        const medicalCostTotal = ref<Partial<MedicalCostAnnualCost>>({})
        const medicalCostItems = ref<MedicalCostCostDetail[]>([])
        const medicalCostItem = ref({ total: '', name: '', time: 0, title: [] as string[], detail: [] as MedicalCostDetail[], type: '' })
        const medicalCostTotalLoading = ref(false)
        const recordDate = ref({
            value: DATE_SHORTCUT[0],
            visible: false,
            list: DATE_SHORTCUT,
        })

        const medicalCostGet = async () => {
            const { data } = await getMedicalCost({ year: costDate.value.value })
            medicalCostTotal.value = data.annual_cost
            medicalCost.value = data.cost_detail
            const nameMap = {
                检查: { color: '#FFC53D' },
                检验: { color: '#4ECB73' },
                其他: { color: '#E75E75' },
                手术: { color: '#008DFF' },
                药品: { color: '#36CFC9' },
            }
            medicalCostItems.value = data.cost_detail.map(item => ({
                ...item,
                color: nameMap[item.name as keyof typeof nameMap].color,
            }))
        }

        const getMedicalCostByDate = async ({ selectedValues }: any) => {
            costDate.value.value = selectedValues.join('')
            costDate.value.visible = false
            showLoadingToast({ message: '计算中...' })
            await medicalCostGet()
            closeToast()
        }

        const medicalHospitalizeGet = async () => {
            showLoadingToast()
            const { data } = await getMedicalHospitalize({ page: 1, per_page: 999, ...recordDate.value.value.params })
            closeToast()
            record.value = data.list
        }

        const getMedicalRecordByDate = ({ selectedOptions }: any) => {
            recordDate.value.value = selectedOptions[0]
            recordDate.value.visible = false
            medicalHospitalizeGet()
        }

        const showMedicalCostDetail = async (item: MedicalCostCostDetail) => {
            if (Number(item.fee) === 0) return
            showLoadingToast()
            const { data } = await getMedicalCostDetail({ ...item, year: costDate.value.value })
            closeToast()
            medicalCostItem.value.type = 'costDetail'
            medicalCostItem.value.time = 0
            medicalCostItem.value.name = `费用构成占比-${item.name}`
            medicalCostItem.value.title = ['项目', '金额(元)']
            medicalCostItem.value.detail = data
            medicalCostItem.value.total = data.reduce((a, b) => a + Number(b.fee), 0).toFixed(2)
            detailVisible.value = true
        }

        const showMedicalRecordDetail = async (item: MedicalHospitalizeList) => {
            if (!item.has_fy) return
            showLoadingToast()
            const { data } = await getMedicalHospitalizeDetail({ ...item, year: costDate.value.value })
            closeToast()
            medicalCostItem.value.type = 'recordDetail'
            medicalCostItem.value.time = item.vst_dt
            medicalCostItem.value.name = `${item.org_name}详情`
            medicalCostItem.value.title = ['项目', '总费用(元)']
            medicalCostItem.value.detail = data
            medicalCostItem.value.total = data.reduce((a, b) => a + Number(b.fee), 0).toFixed(2)
            detailVisible.value = true
        }

        onMounted(() => {
            if (Number(route.query.year)) {
                costDate.value.value = Number(route.query.year)
            }
            medicalHospitalizeGet()
            medicalCostTotalLoading.value = true
            medicalCostGet().then(() => {
                medicalCostTotalLoading.value = false
            })
        })

        return () => (
            <section class="healthProfileMedicalHospital">
                <BubbleTips typeIndex={props.typeIndex} text={props.subTitle || '对你的门诊检查检验结果及日常健康数据监测的记录，其结果直接关联你的健康等级'} />
                <CustomCard
                    title="医疗费用统计"
                    v-slots={{
                        headerExtra: () => (
                            <div class="healthProfileMedicalHospital-timer" onClick={() => (costDate.value.visible = true)}>
                                {costDate.value.value}
                                年
                                <IconCustom icon="bottom" />
                            </div>
                        ),
                    }}
                >
                    {Number(medicalCostTotal.value.total_fee) ? (
                        <div>
                            <div class="healthProfileMedicalHospital-wrapper">
                                <p class="healthProfileMedicalHospital-medicalCostItem">
                                    <label>总费用：</label>
                                    <span>
                                        {medicalCostTotal.value.total_fee}
                                        {' '}
                                        <i>元</i>
                                    </span>
                                </p>
                                <p class="healthProfileMedicalHospital-medicalCostItem">
                                    <label>现金支付：</label>
                                    <span>
                                        {medicalCostTotal.value.zf_fee}
                                        {' '}
                                        <i>元</i>
                                    </span>
                                </p>
                                <p class="healthProfileMedicalHospital-medicalCostItem">
                                    <label>基金支付：</label>
                                    <span>
                                        {medicalCostTotal.value.yb_fee}
                                        {' '}
                                        <i>元</i>
                                    </span>
                                </p>
                                {/* <p class="healthProfileMedicalHospital-medicalCostItem"> */}
                                {/*    <label>统筹：</label> */}
                                {/*    <span> */}
                                {/*        {medicalCostTotal.value.tc_fee} */}
                                {/*        {' '} */}
                                {/*        <i>元</i> */}
                                {/*    </span> */}
                                {/* </p> */}
                                <p class="healthProfileMedicalHospital-medicalCostItem">
                                    <label>个账支付：</label>
                                    <span>
                                        {medicalCostTotal.value.gz_fee}
                                        {' '}
                                        <i>元</i>
                                    </span>
                                </p>
                                <p class="healthProfileMedicalHospital-medicalCostItem">
                                    <label>医保占比：</label>
                                    <span>
                                        {medicalCostTotal.value.yb_rate}
                                        {' '}
                                        <i>%</i>
                                    </span>
                                </p>
                            </div>
                            <p class="healthProfileMedicalHospital-subtitle">费用构成</p>
                            <div class="healthProfileMedicalHospital-wrapper">
                                {medicalCostItems.value.map(item => (
                                    <div class="healthProfileMedicalHospital-detailItem" key={item.name} onClick={() => showMedicalCostDetail(item)}>
                                        <p>{item.name}</p>
                                        <p>
                                            {item.num}
                                            项
                                        </p>
                                        <p>
                                            {item.fee}
                                            元
                                        </p>
                                        <p>{item.rate}</p>
                                        <p class="masterColor">
                                            详情
                                            <IconCustom icon="right" />
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div>
                            {medicalCostTotalLoading.value ? (
                                <GpmSkeleton title row={3} />
                            ) : (
                                <GpmEmpty description="暂无数据" />
                            )}
                        </div>
                    )}
                </CustomCard>
                <CustomCard
                    title="就医行为轨迹"
                    v-slots={{
                        headerExtra: () => (
                            <div class="healthProfileMedicalHospital-timer" onClick={() => (recordDate.value.visible = true)}>
                                {recordDate.value.value.text}
                                <IconCustom icon="bottom" />
                            </div>
                        ),
                    }}
                >
                    {record.value.length ? (
                        <div class="medicalRecord">
                            {record.value.map((item, index) => (
                                <div class="medicalRecord-item" key={index} onClick={() => showMedicalRecordDetail(item)}>
                                    <div class="medicalRecord-item-header">
                                        <em>
                                            [
                                            {item.ptt_tp}
                                            ]
                                        </em>
                                        <span>{item.vst_dt}</span>
                                    </div>
                                    <div class="medicalRecord-item-main">
                                        <p class="medicalRecord-item-main-item">
                                            <label>诊断：</label>
                                            {item.dses_nm}
                                        </p>
                                        <p class="medicalRecord-item-main-item">
                                            <label>机构名称：</label>
                                            {item.org_name}
                                        </p>
                                        <p class="medicalRecord-item-main-item">
                                            <label>就诊科室：</label>
                                            {item.deptname}
                                        </p>
                                    </div>
                                    {item.fee_info && item.has_fy && (
                                        <div class="medicalRecord-item-footer">
                                            <p>
                                                <label>自费：</label>
                                                {item.fee_info.slf_fee}
                                                元
                                            </p>
                                            <p>
                                                <label>医保：</label>
                                                {item.fee_info.mdc_fee}
                                                元
                                            </p>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <GpmEmpty description="您还没有该记录" image={imageMedicalHospitalize} />
                    )}
                </CustomCard>
                <GpmPopup v-model:show={costDate.value.visible} position="bottom" round close-on-popstate teleport=".healthProfile">
                    <GpmPicker
                        default-index={costDate.value.list.findIndex(v => v.value === costDate.value.value)}
                        title="请选择日期"
                        show-toolbar
                        columns={costDate.value.list}
                        onConfirm={getMedicalCostByDate}
                        onCancel={() => (costDate.value.visible = false)}
                    />
                </GpmPopup>
                <GpmPopup v-model:show={recordDate.value.visible} position="bottom" round close-on-popstate teleport=".healthProfile">
                    <GpmPicker title="请选择日期" show-toolbar columns={recordDate.value.list} onConfirm={getMedicalRecordByDate} onCancel={() => (recordDate.value.visible = false)} />
                </GpmPopup>
                <GpmPopup v-model:show={detailVisible.value} position="bottom" round close-on-popstate teleport=".healthProfile">
                    <div class="costDetailPopup">
                        <div class="costDetailPopup-header">
                            {!!medicalCostItem.value.time && <span>{medicalCostItem.value.time}</span>}
                            <b>{medicalCostItem.value.name}</b>
                            <IconCustom onClick={() => (detailVisible.value = false)} icon="close" />
                        </div>
                        <div class="costDetailPopup-main">
                            <div class="costDetailPopup-main-title">
                                {medicalCostItem.value.title.map((item, index) => (
                                    <p key={index}>{item}</p>
                                ))}
                            </div>
                            {medicalCostItem.value.detail.map((item, mainIndex) => (
                                <div class="costDetailPopup-main-item" key={mainIndex}>
                                    {[item.name, medicalCostItem.value.type === 'costDetail' ? undefined : undefined, medicalCostItem.value.type === 'costDetail' ? undefined : undefined, item.fee].filter(Boolean).map((item, index) => (
                                        <p key={index}>{item}</p>
                                    ))}
                                </div>
                            ))}
                            {medicalCostItem.value.type === 'recordDetail' && (
                                <div class="costDetailPopup-main-total">
                                    {['合计', medicalCostItem.value.total].map((item, index) => (
                                        <p key={index}>{item}</p>
                                    ))}
                                </div>
                            )}
                        </div>
                        <p class="costDetailPopup-tips">提醒：如有不准，请按照医院实际发票为准</p>
                    </div>
                </GpmPopup>
            </section>
        )
    },
    { name: 'MedicalHospitalize', props: componentProps },
)
