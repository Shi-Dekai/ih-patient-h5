import { router } from '@src/router'
import { useStoreConfig } from '@src/store/modules/config.ts'
import { showDialog } from '@src/utils/dialog.ts'

export const getContents = (data: Record<any, any>, params: Record<any, any>) =>
    new Function(
        'data',
        `return ${JSON.stringify(params)
            // 去除引号 "data.xxx" => data.xxx
            .replace(/"(data\.[^"]+)"/g, '$1')
            // 去除引号 "`你好 ${data.xxx}`" => `你好 ${data.xxx}`、"'你好' + data.xxx" => '你好' + data.xxx
            .replace(/"(`[^`]+` \+ data\.[^"]+)"/g, '$1')}`,
    )(data)

export const getRealData = (data: Record<any, any>) => {
    const storeConfig = useStoreConfig()
    const template = storeConfig.configs.find(v => v.template_id === data.template_id)
    return {
        ...getContents(data, {
            title: template?.title,
            name: template?.name,
            type: template?.type,
            content: template?.content,
            ...template?.render_config,
            buttons: template?.button_config.buttons,
        }),
    }
}

export const handleButtonClick = async (config: Record<any, any>) => {
    if (config.button_type === 'router') {
        router.push(config.button_router)
    } else if (config.button_type === 'url') {
        window.location.href = config.button_url
    } else {
        showDialog({ title: '提示', message: '暂无详情' })
    }
}
