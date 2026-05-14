import express from 'express'
import type {Express} from 'express'
import {authRouter} from './auth/routes.js'
import {pollRouter} from './poll/routes.js'
import { authenticationMiddleware } from './middleware/auth-middleware.js'

export function createApplication():Express{
    const app=express()

    //middlewares
    app.use(express.json())
    app.use(authenticationMiddleware())

    //routes
    app.get('/',(req,res)=>{
        return res.json({message:"server running home route"})
    })
    app.use('/auth',authRouter)
    app.use('/poll',pollRouter)
    


    return app
}