import type { ExtractPublicPropTypes } from 'vue'
import type { TransferListItem } from '../server'
import { GpmEmpty, GpmImage, GpmLoading } from '@src/components/UI'
import { showImagePreview } from '@src/utils'
import { createNamespace } from '@src/utils/create.ts'
import { getTransferRecordDetail } from '@src/views/User/TransferRecord/server.ts'
import {
    formatPatientBase,
    getCriticalText,
    getOutReason,
    getText,
    getTransferStatusClass,
    getTransferStatusText,
    getTransferTypeText,
    parseImageList,
} from '@src/views/User/TransferRecord/utils.ts'
import { computed, defineComponent, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import './styles.scss'

const [name, bem] = createNamespace('UserTransferRecordDetail')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const InfoRow = (props: { label: string, value?: string }) => (
    <p class={bem('infoRow')}>
        <span class={bem('infoLabel')}>{props.label}</span>
        <span class={bem('infoValue')}>{props.value || '--'}</span>
    </p>
)

const SectionTitle = (props: { title: string }) => (
    <h2 class={bem('sectionTitle')}>{props.title}</h2>
)

export const UserTransferRecordDetail = defineComponent(
    (props: ComponentProps) => {
        const route = useRoute()
        const loading = ref(false)
        const detail = ref<TransferListItem | null>(null)
        const transferId = computed(() => `${route.query.id || ''}`.trim())
        const imageList = computed(() => parseImageList(detail.value?.case_file))
        const patientBase = computed(() => detail.value ? formatPatientBase(detail.value) : ['--', '--', '--'])

        const detailGet = async () => {
            if (!transferId.value)
                return

            loading.value = true
            try {
                const { data } = await getTransferRecordDetail({ id: transferId.value })
                detail.value = data || null
            } finally {
                loading.value = false
            }
        }

        onMounted(() => {
            detailGet()
        })

        return () => (
            <div class={bem()}>
                {
                    loading.value
                        ? (
                                <div class={bem('loading')}>
                                    <GpmLoading size="24px" vertical>加载中...</GpmLoading>
                                </div>
                            )
                        : !detail.value
                                ? <GpmEmpty description="暂无转诊单信息" />
                                : (
                                        <>
                                            <div class={bem('header')}>
                                                <div class={bem('patient')}>
                                                    <strong>{patientBase.value[0]}</strong>
                                                    <span>{patientBase.value[1]}</span>
                                                    <span>{patientBase.value[2]}</span>
                                                    <i>{getTransferTypeText(detail.value)}</i>
                                                    <i class={bem('critical', { active: detail.value.is_critical === 1 })}>{getCriticalText(detail.value)}</i>
                                                </div>
                                                <em class={bem('headerStatus', getTransferStatusClass(detail.value))}>{getTransferStatusText(detail.value)}</em>
                                                <div class={bem('headerRows')}>
                                                    <p>
                                                        <span>转诊单编号：</span>
                                                        <b>{getText(detail.value.id)}</b>
                                                    </p>
                                                    <p>
                                                        <span>手机号：</span>
                                                        <b>{getText(detail.value.mobile, detail.value.mobile_str)}</b>
                                                    </p>
                                                    <p>
                                                        <span>申请时间：</span>
                                                        <b>{getText(detail.value.apply_time, detail.value.gmt_created)}</b>
                                                    </p>
                                                </div>
                                            </div>

                                            <main class={bem('content')}>
                                                <div class={bem('card')}>
                                                    <section class={bem('section')}>
                                                        <SectionTitle title="诊断信息" />
                                                        <div class={bem('block')}>
                                                            <div class={bem('blockLabel')}>诊断：</div>
                                                            <div class={bem('plainText')}>{getText(detail.value.diagnose)}</div>
                                                        </div>
                                                        <div class={bem('block')}>
                                                            <div class={bem('blockLabel')}>病历摘要：</div>
                                                            <div class={bem('plainText')}>{getText(detail.value.case_summary)}</div>
                                                        </div>
                                                        <div class={bem('block')}>
                                                            <div class={bem('blockLabel')}>附件：</div>
                                                            {
                                                                imageList.value.length
                                                                    ? (
                                                                            <div class={bem('imageList')}>
                                                                                {imageList.value.map((image, index) => (
                                                                                    <div class={bem('imageItem')} key={`${image}-${index}`} onClick={() => showImagePreview({ images: imageList.value, startPosition: index })}>
                                                                                        <GpmImage src={image} width="100%" height="100%" fit="cover" />
                                                                                    </div>
                                                                                ))}
                                                                            </div>
                                                                        )
                                                                    : <div class={bem('plainText')}>--</div>
                                                            }
                                                        </div>
                                                        <div class={bem('block')}>
                                                            <div class={bem('blockLabel')}>转出原因：</div>
                                                            <div class={bem('plainText')}>{getOutReason(detail.value)}</div>
                                                        </div>
                                                    </section>

                                                    <section class={bem('section')}>
                                                        <SectionTitle title="申请信息" />
                                                        <InfoRow label="申请机构：" value={getText(detail.value.source_org_name)} />
                                                        <InfoRow label="申请医生：" value={getText(detail.value.source_doctor_name)} />
                                                        <InfoRow label="申请人手机号：" value={getText(detail.value.source_doctor_mobile)} />
                                                    </section>

                                                    <section class={bem('section')}>
                                                        <SectionTitle title="转往信息" />
                                                        <InfoRow label="转往机构：" value={getText(detail.value.target_org_name)} />
                                                        <InfoRow label="转往科室：" value={getText(detail.value.target_dep_name)} />
                                                        <InfoRow label="转往医生：" value={getText(detail.value.target_doctor_name)} />
                                                    </section>

                                                    {
                                                        detail.value.status !== 0 && (
                                                            <section class={bem('section')}>
                                                                <SectionTitle title="处理信息" />
                                                                <InfoRow label="处理结果：" value={getTransferStatusText(detail.value)} />
                                                                {
                                                                    detail.value.status === 2 && (
                                                                        <InfoRow label="拒收原因：" value={getText(detail.value.refuse_reason_other, detail.value.refuse_reason)} />
                                                                    )
                                                                }
                                                                <InfoRow label="处理医生：" value={getText(detail.value.update_by)} />
                                                                <InfoRow label="处理时间：" value={getText(detail.value.handle_time, detail.value.gmt_modified)} />
                                                            </section>
                                                        )
                                                    }
                                                </div>
                                            </main>
                                        </>
                                    )
                }
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserTransferRecordDetail
