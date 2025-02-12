export const loginWechat = () => {
    const config = {
        appid: import.meta.env.VITE_APP_WECHAT_APPID,
        redirect_uri: encodeURIComponent(window.location.href.replace('code=', '')),
        response_type: 'code',
        scope: 'snsapi_base',
        state: 'luhuo',
    }
    window.location.href = `https://open.weixin.qq.com/connect/oauth2/authorize?${Object.keys(config)
        .map(key => `${key}=${config[key as keyof typeof config]}`)
        .join('&')}#wechat_redirect`
}
