import { GpmCell, GpmCellGroup, GpmCol, GpmImage, GpmLoading, GpmRow } from '@src/components/UI'
import { router } from '@src/router'
import { createNamespace } from '@src/utils/create.ts'
import { computed, type ExtractPublicPropTypes } from 'vue'
import { defineComponent } from 'vue'

const [name, bem] = createNamespace('checkList')

const componentProps = {
    illnessInfo: {
        type: Object,
        default: () => ({ reports: [{}] }),
    },
    images: {
        type: Array,
        default: () => [],
    },
    loading: {
        type: Boolean,
    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const CheckList = defineComponent(
    (props: ComponentProps) => {
        const reports = computed(() => {
            return (props.illnessInfo?.reports && props.illnessInfo?.reports[0]) || {}
        })

        const goto_dicom_view = (item) => {
            router.push({
                path: '/user/medicalHistory/check/images',
                query: {
                    dicom_id: router.currentRoute.value.query.dicom_id,
                    series_id: item.series_id,
                    hid: router.currentRoute.value.query.hid,
                },
            })
        }

        return () => (
            <>
                {
                    props.loading
                        ? <GpmLoading size="24px" vertical style="margin-top: 20px">加载中...</GpmLoading>
                        : (
                                <div class={bem()}>
                                    {reports.value.report_time && <GpmCell title={props.illnessInfo.name} label={`报告时间：${reports.value.report_time}`} />}
                                    {props.images.length !== 0 && (
                                        <div style="padding: 0 15px;background-color: var(--color-page);">
                                            <GpmRow gutter="16">
                                                {props.images.map(item => (
                                                    <GpmCol span="8" key={item.series_id}>
                                                        <div style="height: 120px;padding: 10px 0;">
                                                            <GpmImage width="100%" height="100%" src={item.url} fit="cover" onClick={() => goto_dicom_view(item)}>
                                                                {{
                                                                    loading: () => <GpmLoading type="spinner" size="20" />,
                                                                }}
                                                            </GpmImage>
                                                        </div>
                                                    </GpmCol>
                                                ))}
                                            </GpmRow>
                                        </div>
                                    )}
                                    <GpmCellGroup title="检查所见">
                                        <GpmCell title={reports.value.findings || '暂无检查所见'} />
                                    </GpmCellGroup>
                                    <GpmCellGroup title="检查结论">
                                        <GpmCell title={reports.value.conclusion || '暂无检查结论'} />
                                    </GpmCellGroup>
                                </div>
                            )
                }
            </>
        )
    },
    { name, props: componentProps },
)

export default CheckList
