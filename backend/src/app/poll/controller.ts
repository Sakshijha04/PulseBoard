import type {
    Request,
    Response
} from 'express'

import PollService from './service.js'
import { createPollPayloadModel } from './models.js'


class PollController {

    public async handleCreatePoll(
        req: Request,
        res: Response
    ) {

        try {

            // @ts-ignore
            const { id } = req.user

            const validationResult =
                await createPollPayloadModel.safeParseAsync(req.body)

            if (validationResult.error) {
                return res.status(400).json({
                    message: 'body validation failed',
                    error: validationResult.error.issues
                })
            }

            const service =
                new PollService()

            const result =
                await service.createPoll(
                    validationResult.data,
                    id
                )


            if (!result.success) {

                return res.status(400).json({
                    message: "poll creation failed"
                })
            }


            return res.status(201).json({
                message:
                    'poll created successfully',

                data: result.data
            })

        } catch (error) {

            return res.status(500).json({
                message:
                    'internal server error',

                error
            })
        }
    }
}

export default PollController
