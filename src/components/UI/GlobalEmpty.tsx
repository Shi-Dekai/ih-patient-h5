import { getImageUrl } from '@src/utils'
import { Empty, type EmptyProps } from 'vant'
import { defineComponent, type ExtractPropTypes } from 'vue'

type Props = Partial<EmptyProps> & { customImg?: string, imgExt?: string }

export const GlobalEmpty = defineComponent(
    (props: Props, { attrs, slots }) => {
        const allProps: ExtractPropTypes<typeof Empty> = { ...props, ...attrs }
        if (props.customImg) {
            allProps.image = getImageUrl(`empty/${props.customImg}.${props.imgExt || 'svg'}`)
            allProps.class = 'customEmpty'
        }
        return () => <Empty {...allProps}>{slots}</Empty>
    },
    { name: 'GupoEmpty', props: ['customImg', 'imgExt'] },
)
