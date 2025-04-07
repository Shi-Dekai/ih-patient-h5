import type { ExtractPublicPropTypes } from 'vue'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create'
import { MEDICAL_TYPE } from '@src/utils/dict'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { CheckImages } from '@src/views/MedicalHistory/Detail/components/CheckImages'
import { getIllnessInfoPhysical } from '@src/views/MedicalHistory/server.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('illnessItem')

const componentProps = {
    item: {
        required: true,
        type: Object,
        default: () => ({}),
    },
    family: {
        type: Object,
        default: () => ({}),
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const IllnessItem = defineComponent(
    (props: ComponentProps) => {
        const goDetailPhysical = async (item: any) => {
            showOverlayLoadingToast()
            const { data } = await getIllnessInfoPhysical({ ...props.family, ...item })
            closeToast()
            await router.push({ name: 'MedicalOfficePDFViewer', query: { url: data.url } })
        }

        const goDetail = (item: any) => {
            const routerMap = {
                [MEDICAL_TYPE.OUTPATIENT]: { name: 'MedicalHistoryOutpatient', query: { id: item.related_id } },
                [MEDICAL_TYPE.INPATIENT]: { name: 'MedicalHistoryInpatient', query: { id: item.related_id } },
                [MEDICAL_TYPE.EXAMINE]: { name: 'MedicalHistoryExamine', query: { id: item.id, ...(item.is_other ? item : undefined) } },
                [MEDICAL_TYPE.CHECK]: { name: 'MedicalHistoryCheck', query: { dicom_id: item.dicom_id, id: item.dicom_id } },
                [MEDICAL_TYPE.PHYSICAL]: () => goDetailPhysical(item),
            }
            const route = routerMap[item.illnessType.value]
            typeof route === 'function'
                ? route()
                : router.push({
                        ...route,
                        query: { ...route.query, hid: item.illnessHospital?.org_id },
                    })
        }

        return () => (
            <div class={bem()} onClick={() => goDetail(props.item)}>
                <div class={['illnessItem-card']}>
                    <div class="illnessItem-card-header">
                        {props.item.illnessType.text}
                        <IconCustom icon="right" />
                    </div>
                    {props.item.illnessType.value === MEDICAL_TYPE.OUTPATIENT && (
                        <div class="illnessItem-card-middle">
                            {props.item.illnessHospital && (
                                <div class="middleItem">
                                    <label>
                                        <em>就诊医院</em>
                                        ：
                                    </label>
                                    {props.item.org_name}
                                </div>
                            )}
                            <div class="middleItem">
                                <label>
                                    <em>科室</em>
                                    ：
                                </label>
                                {props.item.dept_name}
                            </div>
                            <div class="middleItem">
                                <label>
                                    <em>就诊时间</em>
                                    ：
                                </label>
                                {props.item.clinic_time}
                            </div>
                            <div class="middleItem">
                                <label>
                                    <em>诊断结果</em>
                                    ：
                                </label>
                                {props.item.diagnosis?.map(v => v.name).join('，') || '-'}
                            </div>
                        </div>
                    )}
                    {props.item.illnessType.value === MEDICAL_TYPE.INPATIENT && (
                        <div class="illnessItem-card-middle">
                            {props.item.illnessHospital && (
                                <div class="middleItem">
                                    <label>
                                        <em>就诊医院</em>
                                        ：
                                    </label>
                                    {props.item.org_name}
                                </div>
                            )}
                            <div class="middleItem">
                                <label>
                                    <em>科室</em>
                                    ：
                                </label>
                                {props.item.dept_name}
                            </div>
                            <div class="middleItem">
                                <label>
                                    <em>入院时间</em>
                                    ：
                                </label>
                                {props.item.clinic_time}
                            </div>
                            <div class="middleItem">
                                <label>
                                    <em>诊断结果</em>
                                    ：
                                </label>
                                {props.item.in_diag_name?.map(v => v.name).join('，') || '-'}
                            </div>
                        </div>
                    )}
                    {props.item.illnessType.value === MEDICAL_TYPE.EXAMINE && (
                        <div class="illnessItem-card-middle">
                            {props.item.illnessHospital && (
                                <div class="middleItem">
                                    <label>
                                        <em>就诊医院</em>
                                        ：
                                    </label>
                                    {props.item.hname}
                                </div>
                            )}
                            <div class="middleItem">
                                <label>
                                    <em>检验项目</em>
                                    ：
                                </label>
                                {props.item.name}
                            </div>
                            <div class="middleItem">
                                <label>
                                    <em>检验时间</em>
                                    ：
                                </label>
                                {props.item.examine_time}
                            </div>
                            {!!props.item.exception_count && (
                                <div class="middleItem">
                                    <label>
                                        <em>异常项目</em>
                                        ：
                                    </label>
                                    <span class="errorText">
                                        {props.item.exception_count}
                                        项
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                    {props.item.illnessType.value === MEDICAL_TYPE.CHECK && (
                        <div class="illnessItem-card-middle">
                            {props.item.illnessHospital && (
                                <div class="middleItem">
                                    <label>
                                        <em>就诊医院</em>
                                        ：
                                    </label>
                                    {props.item.hname}
                                </div>
                            )}
                            <div class="middleItem">
                                <label>
                                    <em>影像项目</em>
                                    ：
                                </label>
                                {props.item.name}
                            </div>
                            <div class="middleItem">
                                <label>
                                    <em>检查时间</em>
                                    ：
                                </label>
                                {props.item.check_time}
                            </div>
                            <div class="middleItem">
                                <label>
                                    <em>检查结论</em>
                                    ：
                                </label>
                                {(props.item.reports?.[0]?.conclusion) || '暂无'}
                            </div>
                            <CheckImages dicom_id={props.item.dicom_id} hid={props.item.illnessHospital?.org_id} />
                        </div>
                    )}
                    {props.item.illnessType.value === MEDICAL_TYPE.PHYSICAL && (
                        <div class="illnessItem-card-middle">
                            {props.item.illnessHospital && (
                                <div class="middleItem">
                                    <label>
                                        <em>就诊医院</em>
                                        ：
                                    </label>
                                    {props.item.org_name}
                                </div>
                            )}
                            <div class="middleItem">
                                <label>
                                    <em>体检时间</em>
                                    ：
                                </label>
                                {props.item.exam_at}
                            </div>
                            {props.item.pe_type !== 2 && props.item.total_num && (
                                <div class="middleItem">
                                    <label>
                                        <em>体检项目</em>
                                        ：
                                    </label>
                                    {props.item.total_num}
                                    项
                                </div>
                            )}
                            {props.item.pe_type !== 2 && props.item.warn_num && (
                                <div class="middleItem">
                                    <label>
                                        <em>异常项目</em>
                                        ：
                                    </label>
                                    <span class="errorText">
                                        {props.item.warn_num}
                                        项
                                    </span>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default IllnessItem
