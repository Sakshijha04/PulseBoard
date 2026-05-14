import { z } from 'zod'


export const createPollPayloadModel =
    z.object({

        title:
            z.string().min(3),

        typeOfRespondents:
            z.enum([
                'anonymous',
                'authenticated'
            ]),

        expiresAt:
            z.coerce.date(),

        questions:
            z.array(

                z.object({

                    questionText:
                        z.string().min(4),

                    required:
                        z.boolean(),

                    options:
                        z.array(

                            z.object({

                                text:
                                    z.string().min(2)

                            })

                        ).min(2)
                })

            ).min(1)
    })
