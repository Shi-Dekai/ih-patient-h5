import type { ExtractPublicPropTypes } from 'vue'
import { createNamespace } from '@src/utils/create.ts'
import { defineComponent } from 'vue'
import './styles.scss'

const [name, bem] = createNamespace('UserInspectionDetail')

const componentProps = {} as const

type ComponentProps = ExtractPublicPropTypes<typeof componentProps>

interface TestItem {
    name: string
    result: number | string
    refRange: string
    unit: string
    status?: 'low' | 'high' // 标记结果异常
}

export const UserInspectionDetail = defineComponent(
    (props: ComponentProps) => {
        const reportHeader = {
            title: '血常规',
            type: '检验',
            source: '温州市中西医结合医院',
            doctor: '刘大伟',
            reportTime: '2025-02-12 12:25',
        }

        // 检验项目数据
        const testItems: TestItem[] = [
            {
                name: '谷丙转氨酶（ALT）',
                result: 16,
                refRange: '7-40',
                unit: 'U/L',
            },
            {
                name: '谷草转氨酶（AST）',
                result: 26,
                refRange: '13-35',
                unit: 'U/L',
            },
            {
                name: '空腹血糖（GLU）',
                result: 2.43,
                refRange: '3.59-6.38',
                unit: '10*12L',
                status: 'low',
            },
        ]
        return () => (
            <div class={bem()}>
                {/* 顶部蓝色头部（使用背景图） */}
                <div class={bem('header')}>
                    <div class="header-top">
                        <h1 class="header-title">{reportHeader.title}</h1>
                        <span class="header-type">{reportHeader.type}</span>
                    </div>
                    <div class="divider"></div>
                    <div class="header-info">
                        <p class="info-item">
                            <span class="info-label">来源:</span>
                            <span class="info-value">{reportHeader.source}</span>
                        </p>
                        <p class="info-item">
                            <span class="info-label">申请医师:</span>
                            <span class="info-value">{reportHeader.doctor}</span>
                        </p>
                        <p class="info-item">
                            <span class="info-label">报告时间:</span>
                            <span class="info-value">{reportHeader.reportTime}</span>
                        </p>
                    </div>
                </div>

                {/* 检验项目表格 */}
                <div class={bem('content')}>
                    <div class="test-table">
                        <div class="test-table__header">
                            <div class="test-table__col test-table__col--name">项目名称</div>
                            <div class="test-table__col test-table__col--result">结果</div>
                        </div>
                        {testItems.map((item, index) => (
                            <div class="test-table__row" key={index}>
                                <div class="test-table__col test-table__col--name">
                                    <div class="item-name">{item.name}</div>
                                    <div class="item-ref">
                                        参考范围:
                                        {item.refRange}
                                    </div>
                                </div>
                                <div class="test-table__col test-table__col--result">
                                    <div class="item-result">
                                        {item.status === 'low' && <span class="status-icon status-icon--low">↓</span>}
                                        {item.status === 'high' && <span class="status-icon status-icon--high">↑</span>}
                                        {item.result}
                                    </div>
                                    <div class="item-unit">{item.unit}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )
    },
    { name, props: componentProps },
)

export default UserInspectionDetail
