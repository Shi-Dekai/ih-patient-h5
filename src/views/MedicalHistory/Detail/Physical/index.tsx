import type { ExtractPublicPropTypes } from 'vue'
import checkImage from '@src/assets/medicalHistory/check.png'
import examineImage from '@src/assets/medicalHistory/examine.png'
import physicalImage from '@src/assets/medicalHistory/physical.png'
import physicalDownloadImage from '@src/assets/medicalHistory/physicalDownload.png'
import { GpmLoading } from '@src/components/UI'
import { usePopupCustom } from '@src/hooks/usePopup/custom'
import { router } from '@src/router'
import { useStoreUser } from '@src/store/modules/user'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { MEDICAL_TYPE } from '@src/utils/dict.ts'
import { closeToast, showLoadingToast } from '@src/utils/toast.ts'
import { CheckImages } from '@src/views/MedicalHistory/Detail/components/CheckImages'
import PhysicalItemDetail from '@src/views/MedicalHistory/Detail/components/PhysicalItemDetail'
import { getPhysicalPDFURL } from '@src/views/MedicalHistory/server.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { openLink } from 'gupo-utils'
import { computed, defineComponent, onMounted, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('medicalHistoryPhysical')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const MedicalHistoryPhysical = defineComponent(
    (props: ComponentProps) => {
        const loading = ref(false)
        const physical = ref({})
        const check = ref({})
        const storeUser = useStoreUser()

        const list = computed(() => {
            return physical.value.summary
                .map(v => (v.illnessType = MEDICAL_TYPE.PHYSICAL) && v)
                .concat(check.value.map(v => (v.illnessType = MEDICAL_TYPE.CHECK) && v))
        })

        const hid = computed(() => router.currentRoute.value.query.hid)

        const getIllnessInfo = async (type) => {
            loading.value = true
            const { data } = await getIllnessInfo({
                type,
                hid: hid.value,
                related_id: router.currentRoute.value.query.related_id,
                related_type: 'tjbh',
            })
            loading.value = false
            if (type === MEDICAL_TYPE.PHYSICAL) {
                physical.value = data
            } else if (type === MEDICAL_TYPE.CHECK) {
                check.value = data
            }
        }

        const viewItemDetail = (item) => {
            const { showPopup } = usePopupCustom({
                component: PhysicalItemDetail,
                componentProps: {
                    hid: router.currentRoute.value.query.hid,
                    related_id: router.currentRoute.value.query.related_id,
                    xm_id: item.xm_id,
                },
                position: 'right',
            })
            showPopup()
        }

        const downloadPDF = async () => {
            showLoadingToast()
            const { data } = await getPhysicalPDFURL({
                type: MEDICAL_TYPE.PHYSICAL,
                hid: hid.value,
                related_id: router.currentRoute.value.query.related_id,
                related_type: 'tjbh',
            })
            closeToast()
            if (data) {
                openLink(data)
            } else {
                await showDialog({ title: '提示', message: '暂无详情' })
            }
        }

        onMounted(() => {
            getIllnessInfo(MEDICAL_TYPE.PHYSICAL)
            getIllnessInfo(MEDICAL_TYPE.CHECK)
        })

        return () => (
            <section class={bem()}>
                {
                    loading.value
                        ? <GpmLoading size="24px" vertical style="margin-top: 20px;">加载中...</GpmLoading>
                        : (
                                <div>
                                    <div class="medicalHistoryPhysical-header">
                                        <div class="medicalHistoryPhysical-header-top">
                                            <img src={physicalImage} alt="" />
                                            <p>
                                                {storeUser.user.display_name}
                                                {' '}
                                                ·
                                                {' '}
                                                {physical.value.sex}
                                                {' '}
                                                ·
                                                {' '}
                                                {physical.value.age}
                                                岁
                                            </p>
                                        </div>
                                        <div class="medicalHistoryPhysical-header-bottom">
                                            <p>
                                                <IconCustom icon="physical-hospital" />
                                                <label>体检医院</label>
                                                ：
                                                {physical.value.dwmc}
                                            </p>
                                            <p>
                                                <IconCustom icon="physical-time" />
                                                <label>体检时间</label>
                                                ：
                                                {physical.value.clinic_time}
                                            </p>
                                            <p>
                                                <IconCustom icon="physical-info" />
                                                <label>体检项目</label>
                                                ：
                                                {list.value.length}
                                                {' '}
                                                项
                                            </p>
                                        </div>
                                    </div>
                                    <div class="medicalHistoryPhysical-detail">
                                        <p class="medicalHistoryPhysical-detail-title">总检报告</p>
                                        <div class="medicalHistoryPhysical-detail-content">
                                            <p>
                                                <span>
                                                    总检医生：
                                                    {physical.value.doctor}
                                                </span>
                                                <span>
                                                    总检日期：
                                                    {physical.value.zjrq}
                                                </span>
                                            </p>
                                            <pre>{physical.value.zs}</pre>
                                        </div>
                                        <p class="medicalHistoryPhysical-detail-title">异常解读</p>
                                        <div class="medicalHistoryPhysical-detail-content">
                                            <p>
                                                <span>
                                                    总检医生：
                                                    {physical.value.doctor}
                                                </span>
                                                <span>
                                                    总检日期：
                                                    {physical.value.zjrq}
                                                </span>
                                            </p>
                                            <pre>{physical.value.jy}</pre>
                                        </div>
                                        <p class="medicalHistoryPhysical-detail-title">检查详情</p>
                                        <div class="medicalHistoryPhysical-detail-content">
                                            <div class="medicalHistoryPhysical-items">
                                                {list.value.map(item => (
                                                    <div class="medicalHistoryPhysical-items-item" key={item.xm_id}>
                                                        {item.illnessType === MEDICAL_TYPE.PHYSICAL && (
                                                            <div class="medicalHistoryPhysical-items-item" onClick={() => viewItemDetail(item)}>
                                                                <img src={examineImage} alt="" />
                                                                <div class="medicalHistoryPhysical-items-item-info">
                                                                    <em>{item.dept_name}</em>
                                                                    <p>
                                                                        {item.count}
                                                                        项检查
                                                                    </p>
                                                                    <p>
                                                                        小结：
                                                                        {item.result}
                                                                    </p>
                                                                    <p>
                                                                        <b>
                                                                            检查者：
                                                                            {item.doctor}
                                                                        </b>
                                                                        <span>{item.time}</span>
                                                                    </p>
                                                                </div>
                                                                <IconCustom icon="right" />
                                                            </div>
                                                        )}
                                                        {item.illnessType === MEDICAL_TYPE.CHECK && (
                                                            <div
                                                                class="medicalHistoryPhysical-items-item"
                                                                onClick={() => router.push({ name: 'MedicalHistoryCheck', query: { dicom_id: item.dicom_id, hid: hid.value } })}
                                                            >
                                                                <img src={checkImage} alt="" />
                                                                <div class="medicalHistoryPhysical-items-item-info">
                                                                    <em>{item.name}</em>
                                                                    <CheckImages dicom_id={item.dicom_id} hid={hid.value} />
                                                                    <p>
                                                                        小结：
                                                                        {item.reports.map(v => v.conclusion).join('，')}
                                                                    </p>
                                                                    <p>
                                                                        <b>
                                                                            检查者：
                                                                            {item.doctor}
                                                                        </b>
                                                                        <span>{item.check_time}</span>
                                                                    </p>
                                                                </div>
                                                                <IconCustom icon="right" />
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )
                }
                <img class="medicalHistoryPhysical-pdf" onClick={downloadPDF} src={physicalDownloadImage} alt="" />
            </section>
        )
    },
    { name, props: componentProps },
)

export default MedicalHistoryPhysical
