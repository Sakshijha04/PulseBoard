export interface PollOption {
    text: string
}

export interface PollQuestion {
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