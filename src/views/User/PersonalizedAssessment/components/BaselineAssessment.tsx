import type { PropType } from 'vue'
import { PersonalizedAssessmentList } from '@src/views/User/PersonalizedAssessment/components/AssessmentList.tsx'
import { defineComponent } from 'vue'

export const PersonalizedAssessmentBaseline = defineComponent({
    name: 'PersonalizedAssessmentBaseline',
    props: {
        projectId: {
            type: String,
            default: '',
        },
        userProjectId: {
            type: String,
            default: '',
        },
        userPlanId: {
            type: String,
            default: '',
        },
        reportInstanceId: {
            type: String as PropType<string | undefined>,
            default: '',
        },
        startTime: {
            type: String,
            default: '',
        },
        endTime: {
            type: String,
            default: '',
        },
    },
    setup(props) {
        return () => (
            <PersonalizedAssessmentList
                stage={0}
                projectId={props.projectId}
                userProjectId={props.userProjectId}
                userPlanId={props.userPlanId}
                reportInstanceId={props.reportInstanceId}
                reportButtonText="查看基线评估报告"
                startTime={props.startTime}
                endTime={props.endTime}
            />
        )
    },
})

export default PersonalizedAssessmentBaseline
