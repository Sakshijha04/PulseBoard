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

    public async handleUpdatePoll(
        req: Request,
        res: Response
    ) {

        try {

            // @ts-ignore
            const { id } = req.user
            
            const { pollId } = req.params

            if (
                !pollId
                || Array.isArray(pollId)
            ) {

                return res.status(400).json({
                    message: 'poll id is required'
                })
            }

            const service =
                new PollService()

            const result =
                await service.updatePoll(
                    pollId,
                    req.body,
                    id
                )


            if (!result.success) {

                return res.status(400).json({
                    message: result.message
                })
            }


            return res.status(200).json({
                message:
                    'poll updated successfully',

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

    public async handleDeletePoll(
        req: Request,
        res: Response
    ) {

        try {

            // @ts-ignore
            const { id } = req.user

            const { pollId } = req.params

            if (
                !pollId
                || Array.isArray(pollId)
            ) {

                return res.status(400).json({
                    message: 'poll id is required'
                })
            }

            const service =
                new PollService()

            const result =
                await service.deletePoll(
                    pollId,
                    id
                )


            if (!result.success) {

                return res.status(400).json({
                    message:
                        result.message
                })
            }


            return res.status(200).json({
                message:
                    'poll deleted successfully'
            })

        } catch (error) {

            return res.status(500).json({
                message:
                    'internal server error',

                error
            })
        }
    }

    public async handleGetPoll(
        req: Request,
        res: Response
    ) {

        try {

            const { pollId } =
                req.params

            if (
                !pollId
                || Array.isArray(pollId)
            ) {

                return res.status(400).json({
                    message: 'poll id is required'
                })
            }


            const service =
                new PollService()


            const result =
                await service.getPoll(
                    pollId
                )


            if (!result.success) {

                return res.status(400).json({
                    message:
                        result.message
                })
            }


            return res.status(200).json({

                message:
                    'poll fetched successfully',

                data:
                    result.data
            })

        } catch (error) {

            return res.status(500).json({

                message:
                    'internal server error',

                error
            })
        }
    }

    public async handleGetMyPolls(
        req: Request,
        res: Response
    ) {

        try {

            // @ts-ignore
            const { id } = req.user


            const service =
                new PollService()


            const result =
                await service.getMyPolls(
                    id
                )


            if (!result.success) {

                return res.status(400).json({
                    message:'No Polls Found.Create your own polls'
                        
                })
            }


            return res.status(200).json({

                message:
                    'polls fetched successfully',

                data:
                    result.data
            })

        } catch (error) {

            return res.status(500).json({

                message:
                    'internal server error',

                error
            })
        }
    }

    public async handleSubmitResponse(
        req: Request,
        res: Response
    ) {

        try {

            const service =
                new PollService()


            const result =
                await service.submitResponse(
                    req.body
                )


            if (!result.success) {

                return res.status(400).json({
                    message:
                        result.message
                })
            }


            return res.status(201).json({

                message:
                    'response submitted successfully',

                data:
                    result.data
            })

        } catch (error) {

            return res.status(500).json({

                message:
                    'internal server error',

                error
            })
        }
    }

    public async handlePublishPoll(
        req: Request,
        res: Response
    ) {

        try {

            const { pollId } =req.params
            if (
                !pollId
                || Array.isArray(pollId)
            ) {

                return res.status(400).json({
                    message: 'poll id is required'
                })
            }

            // @ts-ignore
            const { id: userId } =req.user


            const service =new PollService()



            const result =
                await service.publishPoll(
                    pollId,
                    userId
                )


            if (!result.success) {

                return res.status(400).json({
                    message:
                        result.message
                })
            }


            return res.status(200).json({
                message:
                    'poll published successfully',
                data:
                    result.data
            })

        } catch (error) {

            return res.status(500).json({
                message:
                    'internal server error',
                error
            })
        }
    }

    public async handleGetAnalytics(
        req: Request,
        res: Response
    ) {

        try {

            const { pollId } =req.params

            if (
                !pollId
                || Array.isArray(pollId)
            ) {

                return res.status(400).json({
                    message: 'poll id is required'
                })
            }


            // @ts-ignore
            const { id: userId } =req.user


            const service =new PollService()


            const result =
                await service.getAnalytics(
                    pollId,
                    userId
                )


            if (!result.success) {

                return res.status(400).json({
                    message:
                        result.message
                })
            }


            return res.status(200).json({
                message:
                    'analytics fetched successfully',
                data:
                    result.data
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
