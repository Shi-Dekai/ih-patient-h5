import type { ExtractPublicPropTypes } from 'vue'
import { FamilySwitch } from '@src/components/FamilySwitch'
import { GlobalAvatar } from '@src/components/GlobalAvatar'
import { GpmDropdownItem, GpmDropdownMenu, GpmEmpty } from '@src/components/UI'
import { router } from '@src/router'
import { useStoreUser } from '@src/store/modules/user'
import { createNamespace } from '@src/utils/create.ts'
import { showDialog } from '@src/utils/dialog.ts'
import { DATE_SHORTCUT, GENDER, MEDICAL_TYPE } from '@src/utils/dict'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { IllnessItem } from '@src/views/MedicalHistory/components/IllnessItem'
import { getHospitalList, getMedicalHistoryData } from '@src/views/MedicalHistory/server.ts'
import { IconCustom } from 'gupo-icons-vue3'
import { computed, defineComponent, onActivated, ref } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('MedicalHistory')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

const initHospitalList = [{ text: '全部医院', value: 0 }]
export const MedicalHistory = defineComponent(
    (props: ComponentProps) => {
        const storeUser = useStoreUser()
        const currentFamily = ref({})
        const pageKey = ref(0)
        const hospitalList = ref([...initHospitalList])
        const currentHospital = ref(0)
        const currentType = ref(0)
        const currentDate = ref(0)
        const typeList = ref([
            { text: '全部', value: 0 },
            ...(Object.keys(MEDICAL_TYPE.label) as Array<keyof typeof MEDICAL_TYPE.label>).map(key => ({
                text: MEDICAL_TYPE.label[key],
                value: key,
            })),
        ])

        const currentUser = computed(() => {
            return currentFamily.value.relation_name
                ? currentFamily.value
                : {
                        relation_name: storeUser.user.display_name,
                        really_account_id: storeUser.user.account_id,
                        sex: storeUser.user.gender,
                        age: storeUser.user.age,
                        relation_phone: storeUser.user.display_phone,
                        image: storeUser.user.face_image,
                    }
        })
        const illnessData = ref({})
        const illnessList = ref([])

        const hospitalListGet = async () => {
            showOverlayLoadingToast()
            const { data } = await getHospitalList({
                related_id: currentFamily.value.really_account_id,
                relation_account_id: currentFamily.value.really_account_id,
            })
            closeToast()
            hospitalList.value = [...initHospitalList, ...(data || []).map(v => ({ ...v, text: v.org_nm, value: v.org_id }))]
            return data || []
        }
        const illnessDataGet = async (hospitals) => {
            showOverlayLoadingToast()
            const allList = hospitals.reduce(
                (a, b) => a.concat(typeList.value.slice(1).map(v => ({ type: v.value, hid: b.org_id, hname: b.org_nm, org_id: b.org_id }))),
                [],
            )
            await Promise.all(
                allList.map(async (v) => {
                    const { data } = await getMedicalHistoryData({
                        type: v.type,
                        method: 'get',
                        hid: v.org_id,
                        related_type: 'sfzh',
                        related_id: currentFamily.value.really_account_id,
                        relation_account_id: currentFamily.value.really_account_id,
                        hospital_name: v.hname,
                        ...DATE_SHORTCUT[currentDate.value]?.params,
                    })
                    const list = data?.data || data || []
                    if (list.length) {
                        closeToast()
                        hasLoaded = true
                    }
                    const currentData = list.map(dataItem => ({
                        ...dataItem,
                        illnessType: typeList.value.find(type => type.value === v.type),
                        illnessHospital: hospitalList.value.find(hospital => hospital.org_id === v.org_id),
                    }))
                    illnessData.value[v.org_id] = {
                        ...illnessData.value[v.org_id],
                        [v.type]: currentData,
                    }
                    // 创建子项的所有
                    illnessData.value[v.org_id][0] = (illnessData.value[v.org_id][0] || []).concat(currentData)
                    // 创建医院所有
                    illnessData.value[0] = illnessData.value[0] || {}
                    illnessData.value[0][0] = (illnessData.value[0][0] || []).concat(currentData)
                    illnessData.value[0][v.type] = (illnessData.value[0][v.type] || []).concat(currentData)
                    pageKey.value += 1
                    handleChange()
                }),
            )
            closeToast()
        }

        const handleChange = (type?: string) => {
            if (type === 'date') {
                resetList()
                return
            }
            illnessList.value
                = illnessData.value?.[currentHospital.value]?.[currentType.value]?.sort(
                    (a, b) =>
                        new Date(b.clinic_time || b.examine_time || b.check_time || b.exam_at).getTime()
                            - new Date(a.clinic_time || a.examine_time || a.check_time || a.exam_at).getTime(),
                ) || []
        }
        const familySwitchConfirm = (item) => {
            currentFamily.value = item
            currentDate.value = 0
            resetList()
        }
        const showMedicalHistoryTips = () => {
            showDialog({
                title: '说明',
                message:
                    '　　患者登录互联网医院后，需要实名绑定个人身份信息，与身份信息绑定的个人历史病历便会一同自动绑定至互联网医院。 \n'
                    + '　　此智能化步骤是为患者在线上问诊时为医生提供更全面的参考，以便于医生更好的为患者提供医疗服务。\n'
                    + '　　除受诊医生和患者自己，病历数据完全保密，患者可放心。',
                confirmButtonText: '了解了',
                messageAlign: 'left',
            })
        }

        let hasLoaded = false
        const resetList = () => {
            hasLoaded = false
            currentHospital.value = 0
            if (!router.currentRoute.value.query.type) currentType.value = 0
            illnessData.value = {}
            illnessList.value = []
            init()
        }
        const init = async () => {
            if (hasLoaded) return
            const data = await hospitalListGet()
            if (data.length !== 0) {
                await illnessDataGet(data)
                handleChange()
            }
            hasLoaded = true
        }
        onActivated(() => {
            init()
        })
        return () => (
            <div class={bem()}>
                <div class={bem('header')}>
                    {/* <div class={bem('header-top')}> */}
                    {/*    <FamilySwitch title="查看家人病历" onConfirm={familySwitchConfirm} defaultCurrent={currentUser.value} /> */}
                    {/* </div> */}
                    <div class={bem('header-middle')}>
                        <GlobalAvatar src={currentUser.value.image} />
                        <div class="middleInfo">
                            <em>{currentUser.value.relation_name}</em>
                            <p>
                                {GENDER.label[currentUser.value.sex]}
                                {' '}
                                {currentUser.value.age}
                                岁
                            </p>
                        </div>
                    </div>
                    <div class={bem('header-bottom')}>
                        <span onClick={showMedicalHistoryTips}>
                            {' '}
                            病历说明
                            <IconCustom icon="error" />
                        </span>
                    </div>
                </div>
                <div class={bem('main')}>
                    {
                        hospitalList.value.length === 1
                            ? <GpmEmpty description="暂无记录" />
                            : (
                                    <div class={bem('main-filter')}>
                                        <GpmDropdownMenu active-color="#27c2b0">
                                            <GpmDropdownItem onChange={handleChange} v-model={currentHospital.value} options={hospitalList.value} />
                                            <GpmDropdownItem onChange={handleChange} v-model={currentType.value} options={typeList.value} />
                                            <GpmDropdownItem onChange={() => handleChange('date')} v-model={currentDate.value} options={DATE_SHORTCUT} />
                                        </GpmDropdownMenu>
                                    </div>
                                )
                    }
                    <div class={bem('main-list')}>
                        {
                            illnessList.value.length === 0 && hospitalList.value.length !== 1
                            && <GpmEmpty description="暂无记录" />
                        }
                        {illnessList.value.map(item => (
                            <IllnessItem key={item.illnessType.value + item.id + item.name} item={item} />
                        ))}
                    </div>
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default MedicalHistory
