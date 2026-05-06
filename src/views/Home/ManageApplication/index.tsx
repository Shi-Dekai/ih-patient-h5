import type { ExtractPublicPropTypes } from 'vue'
import type { ArchiveProfile, MainTabKey, RecordFilter, RecordStatus } from './types'
import { GpmTab, GpmTabs } from '@src/components/UI'
import { useStoreUser } from '@src/store/modules/user.ts'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { showToast } from '@src/utils/toast.ts'
import { manageApplyRecordGet } from '@src/views/Home/server.ts'
import { computed, defineComponent, onMounted, reactive, ref } from 'vue'
import ManageApplicationApplyTab from './Tabs/Apply'
import ManageApplicationRecordTab from './Tabs/Record'
import './styles.scss'

const [name, bem] = createNamespace('HomeManageApplication')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const recordFilters: Array<{ key: RecordFilter, label: string }> = [
    { key: 'all', label: '全部' },
    { key: 'pending', label: '待审核' },
    { key: 'approved', label: '审核通过' },
    { key: 'rejected', label: '审核拒绝' },
]

const statusTextMap: Record<RecordStatus, string> = {
    pending: '待审核',
    approved: '审核通过',
    rejected: '审核拒绝',
}

const phoneRegExp = /^(?:(?:\+|00)86)?1[3-9]\d{9}$/

const maskIdCard = (value: string) => {
    const text = `${value || ''}`.trim()
    if (text.length < 8)
        return text || '--'
    return `${text.slice(0, 4)}**********${text.slice(-4)}`
}

const getBirthDateFromIdCard = (value: string) => {
    const text = `${value || ''}`.trim()
    if (text.length === 18) {
        return `${text.slice(6, 10)}-${text.slice(10, 12)}-${text.slice(12, 14)}`
    }
    if (text.length === 15) {
        return `19${text.slice(6, 8)}-${text.slice(8, 10)}-${text.slice(10, 12)}`
    }
    return '--'
}

export const HomeManageApplication = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        const activeMainTab = ref<MainTabKey>('apply')
        const activeRecordFilter = ref<RecordFilter>('all')
        const state = reactive({
            formData: {
                phone: `${storeUser.user.phone || storeUser.user.display_phone || ''}`.trim(),
                note: '',
            },
            hasPendingReview: false,
        })

        const archiveProfile = computed<ArchiveProfile>(() => ({
            name: `${storeUser.user.display_name || storeUser.user.name || '--'}`.trim() || '--',
            accountId: `${storeUser.user.account_id || storeUser.user.display_account_id || '--'}`.trim() || '--',
            phone: `${state.formData.phone || '--'}`.trim() || '--',
            gender: `${storeUser.user.display_gender || '--'}`.trim() || '--',
            birthDate: getBirthDateFromIdCard(`${storeUser.user.account_id || ''}`),
        }))

        const hasPendingReview = computed(() => state.hasPendingReview)
        const maskedAccountId = computed(() => maskIdCard(archiveProfile.value.accountId))

        const validate = () => {
            if (!phoneRegExp.test(state.formData.phone)) {
                showToast({ message: '请填写正确的手机号码' })
                return false
            }
            return true
        }

        const handleSubmit = async () => {
            if (!validate())
                return

            await showDialog({
                title: '提示',
                message: '纳管申请接口待接入，当前先完成页面交互与表单展示。',
            })
        }

        onMounted(async () => {
            const res = await manageApplyRecordGet({
                apply_status: 0,
                page_number: 1,
                page_size: 1,
            })
            state.hasPendingReview = !!res?.data?.results?.length
        })

        return () => (
            <section class={bem()}>
                <div class={bem('inner')}>
                    <GpmTabs
                        v-model={activeMainTab.value}
                        class={bem('tabs')}
                        line-width="1.4em"
                    >
                        <GpmTab title="纳管申请" name="apply">
                            <ManageApplicationApplyTab
                                archiveProfile={archiveProfile.value}
                                hasPendingReview={hasPendingReview.value}
                                phone={state.formData.phone}
                                note={state.formData.note}
                                maskedAccountId={maskedAccountId.value}
                                onPhoneChange={value => state.formData.phone = value}
                                onNoteChange={value => state.formData.note = value}
                                onSubmit={handleSubmit}
                            />
                        </GpmTab>

                        <GpmTab title="申请记录" name="records">
                            <ManageApplicationRecordTab
                                filters={recordFilters}
                                activeFilter={activeRecordFilter.value}
                                statusTextMap={statusTextMap}
                                onFilterChange={value => activeRecordFilter.value = value}
                            />
                        </GpmTab>
                    </GpmTabs>
                </div>
            </section>
        )
    },
    { name, props: componentProps },
)

export default HomeManageApplication
