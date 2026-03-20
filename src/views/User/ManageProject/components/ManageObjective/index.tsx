import type { ManageProject } from '@src/views/User/ManageProject/server.ts'
import type { ExtractPublicPropTypes, PropType } from 'vue'
import { GpmTitle } from '@gupo-mobile/ui'
import { GlobalCard } from '@src/components/GlobalCard'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { formatTime } from '@src/utils/time.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('ManageProjectManageObjective')

const componentProps = {
    project: {
        type: Object as PropType<Partial<ManageProject>>,
        required: true,

    },
} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

export const ManageProjectManageObjective = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()

        return () => (
            <div class={bem()}>
                <GpmTitle icon="clock" text="管理目标" />
                <div class={bem('table')}>
                    <table>
                        <tbody>
                            <tr>
                                {
                                    ['指标名称', '目标', '变化幅度'].map(item => <th key={item}>{ item }</th>)
                                }
                            </tr>
                            {
                                props.project?.target_items?.map((item, index) => (
                                    <tr key={index}>
                                        <td>{ item.target_name }</td>
                                        <td>
                                            { item.target_val }
                                            { item.target_unit_en }
                                        </td>
                                        <td>
                                            需
                                            <span class="colorError">-5kg</span>
                                        </td>
                                    </tr>
                                ),
                                )
                            }
                        </tbody>
                    </table>
                </div>
                <GpmTitle icon="clock" text="管理周期" />
                <GlobalCard>
                    <div class={bem('formItem')}>
                        <label>起止时间：</label>
                        <p>
                            {formatTime({ time: storeUser.manageInfo.base_date })}
                            {' '}
                            至
                            {' '}
                            {formatTime({ time: storeUser.manageInfo.finish_time })}
                            (
                            {formatTime({ time: storeUser.manageInfo.finish_time, format: false }).diff(storeUser.manageInfo.base_date, 'day') + 1}
                            天)
                        </p>
                    </div>
                </GlobalCard>
                <GpmTitle icon="clock" text="管理说明" />
                <GlobalCard>
                    {
                        props.project.target_desc || '-'
                    }
                </GlobalCard>
                <GpmTitle icon="clock" text="纳管信息" />
                <GlobalCard>
                    <div class={bem('formItem')}>
                        <label>纳管人：</label>
                        <p>{ props.project.manager_name || '-' }</p>
                    </div>
                    <div class={bem('formItem')}>
                        <label>纳管日期：</label>
                        <p>{formatTime({ time: props.project?.manager_time })}</p>
                    </div>
                </GlobalCard>
            </div>
        )
    },
    { name, props: componentProps },
)
