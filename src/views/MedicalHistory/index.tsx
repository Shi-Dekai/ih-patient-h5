import { FamilySwitch } from '@src/components/FamilySwitch'
import { GpmDropdownItem, GpmDropdownMenu, GpmEmpty } from '@src/components/UI'
import { router } from '@src/router'
import { useStoreUser } from '@src/store/modules/user'
import { createNamespace } from '@src/utils/create.ts'
import { DATE_SHORTCUT, GENDER, MEDICAL_TYPE } from '@src/utils/dict'
import { closeToast, showOverlayLoadingToast } from '@src/utils/toast.ts'
import { IllnessItem } from '@src/views/MedicalHistory/components/IllnessItem'
import { getHospitalList, getMedicalHistoryData } from '@src/views/MedicalHistory/server.ts'
import { type ExtractPublicPropTypes, onActivated } from 'vue'
import { computed, defineComponent, ref } from 'vue'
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
                text: MEDICAL_TYPE.label[key].label,
                value: key,
                url: MEDICAL_TYPE.label[key].url,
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
            hospitalList.value = [...initHospitalList, ...(data.list || []).map(v => ({ ...v, text: v.org_nm, value: v.org_id }))]
            return data.list || []
        }
        const illnessDataGet = async (hospitals) => {
            showOverlayLoadingToast()
            const allList = hospitals.reduce(
                (a, b) => a.concat(typeList.value.slice(1).map(v => ({ url: v.url, type: v.value, hid: b.hid, hname: b.org_nm, org_id: b.org_id }))),
                [],
            )
            await Promise.all(
                allList.map(async (v) => {
                    const { data } = await (typeof v.url === 'string' ? getMedicalHistoryData : v.url)({
                        request_url: v.url,
                        request_type: 'get',
                        hid: v.hid,
                        related_type: 'sfzh',
                        related_id: currentFamily.value.really_account_id,
                        relation_account_id: currentFamily.value.really_account_id,
                        hospital_name: v.hname,
                        org_id: v.org_id,
                        ...DATE_SHORTCUT[currentDate.value]?.params,
                    })
                    const list = data?.data || data || []
                    if (list.length) closeToast() // 更名为 closeToast
                    const currentData = list.map(dataItem => ({
                        ...dataItem,
                        illnessType: typeList.value.find(type => type.value === v.type),
                        illnessHospital: hospitalList.value.find(hospital => hospital.hid === v.hid),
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
            closeToast() // 更名为 closeToast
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
                    <div class={bem('header-top')}>
                        <FamilySwitch title="查看家人病历" onConfirm={familySwitchConfirm} defaultCurrent={currentUser.value} />
                    </div>
                    <div class={bem('header-middle')}>
                        <div class="middleAvatar">
                            <img src={currentUser.value.image} alt="" />
                        </div>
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
                            <IllnessItem key={item.id + item.name} item={item} />
                        ))}
                    </div>
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default MedicalHistory
