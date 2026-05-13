import { z } from 'zod'


export const signupPayloadModel = z.object({
    username:z.string().min(2),
    email: z.email(),
    password: z.string().min(6)
})

export const signinPayloadModel = z.object({
    email: z.email(),
    password: z.string().min(6)
})