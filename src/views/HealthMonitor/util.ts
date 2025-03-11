export const getRiseOrFallType = (type: number) => {
    const typeMap = { 1: 'rise', 3: 'fall' }
    return typeMap[type as keyof typeof typeMap]
}

export const getExtraChartOptions = () => ({
    tooltip: {
        position: () => ['200%', '200%'],
    },
    title: { show: false },
    legend: { show: true, bottom: 0 },
    grid: {
        left: '6%',
        right: '12%',
        top: '5%',
        bottom: '28%',
        containLabel: false,
    },
})

export const isUnexpectSystolicPressure = (data: number) => data > 139 || data < 90

export const isUnexpectDiastolicPressure = (data: number) => data < 60 || data > 89

export const isUnexpectSugar = (data: number) => data > 11.1
