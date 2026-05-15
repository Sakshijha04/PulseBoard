export interface PollOption {
    optionId?:string
    text: string
}

export interface PollQuestion {
    questionId?:string
    questionText: string

    required: boolean

    options: PollOption[]
}

export interface CreatePollPayload {

    title: string

    typeOfRespondents:
        'anonymous'
        | 'authenticated'

    expiresAt: Date

    questions: PollQuestion[]
}