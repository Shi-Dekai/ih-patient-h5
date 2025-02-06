import eruda from 'eruda'
import { getURLParams } from 'gupo-utils'
import VConsole from 'vconsole'

// config docs: https://github.com/liriliri/eruda/blob/master/doc/API.md
if (getURLParams('debug') && !window.eruda)
    eruda.init()

// config docs: https://github.com/Tencent/vConsole/blob/dev/doc/public_properties_methods.md
if (getURLParams('console') && !window.vconsole)
    // eslint-disable-next-line no-new
    new VConsole()
