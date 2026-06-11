const pickReviewText = (review: any, keys: string[]) => {
    const sources = [review?.data, review]

    for (const source of sources) {
        for (const key of keys) {
            const value = `${source?.[key] || ''}`.trim()
            if (value)
                return value
        }
    }

    return ''
}

export const getReviewGuideText = (review: any) =>
    pickReviewText(review, ['review_content', 'content', 'suggestion'])

export const hasReviewFeedbackContent = (review: any) =>
    Boolean(pickReviewText(review, ['feedback_content', 'feed_back_content', 'feedback_text', 'feedback', 'reply_content', 'reply']))
