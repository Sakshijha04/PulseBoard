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

