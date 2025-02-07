interface ConfigCardRenderConfigClickRequestData {
    notice_id: string
}

interface ConfigCardRenderConfigClickRequest {
    url: string
    data: ConfigCardRenderConfigClickRequestData
    method: string
}

interface ConfigCardRenderConfigClick {
    type: string
    request: ConfigCardRenderConfigClickRequest
    trigger: string
}

interface ConfigCardRenderConfig {
    time: string
    click: ConfigCardRenderConfigClick
    isRead: string
    noticeId: string
}

interface ConfigCardButtonConfigButtonsButtonRouterQuery {
    tab: string
}

interface ConfigCardButtonConfigButtonsButtonRouter {
    name: string
    query: ConfigCardButtonConfigButtonsButtonRouterQuery
}

interface ConfigCardButtonConfigButtons {
    button_type: 'link' | 'component' | 'router' | 'function'
    button_title: string
    button_hidden: boolean
    button_router: ConfigCardButtonConfigButtonsButtonRouter
    button_render_class: string
    button_link?: string
    button_url?: string
    button_function?: string
    button_component?: string
}

interface ConfigCardButtonConfig {
    layout: string
    buttons: ConfigCardButtonConfigButtons
    render_class: string
}

export interface ConfigCard {
    template_id: string
    render_config: ConfigCardRenderConfig
    button_config: ConfigCardButtonConfig
    name: string
    title: string
    type: string
    content: string
}
