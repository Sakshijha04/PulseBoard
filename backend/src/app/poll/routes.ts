import { Router } from 'express'

import PollController from './controller.js'

import { restrictToAuthenticatedUser } from '../middleware/auth-middleware.js'



export const pollRouter: Router = Router()


const controller = new PollController()



pollRouter.post(
    '/create',
    restrictToAuthenticatedUser(),
    controller.handleCreatePoll.bind(controller)
)
pollRouter.post(
    '/update/:pollId',
    restrictToAuthenticatedUser(),
    controller.handleUpdatePoll.bind(controller)
)

pollRouter.post(
    '/delete/:pollId',
    restrictToAuthenticatedUser(),
    controller.handleDeletePoll.bind(controller)
)

// PUBLIC POLL

pollRouter.get(
    '/public/:pollId',
    controller.handleGetPoll.bind(controller)
)


// PROTECTED POLL

pollRouter.get(
    '/protected/:pollId',
    restrictToAuthenticatedUser(),
    controller.handleGetPoll.bind(controller)
)

pollRouter.get(
    '/my-polls',
    restrictToAuthenticatedUser(),
    controller.handleGetMyPolls.bind(controller)
)

pollRouter.post(
    '/submit-response',
    controller.handleSubmitResponse.bind(controller)
)

pollRouter.patch(
    '/publish/:pollId',
    restrictToAuthenticatedUser(),
    controller.handlePublishPoll.bind(controller)
)

pollRouter.get(
    '/analytics/:pollId',
    restrictToAuthenticatedUser(),
    controller.handleGetAnalytics.bind(controller)
)



