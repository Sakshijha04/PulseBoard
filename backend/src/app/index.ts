import express from 'express'
import type {Express} from 'express'
import {authRouter} from './auth/routes.js'
import {pollRouter} from './poll/routes.js'
import { authenticationMiddleware } from './middleware/auth-middleware.js'

export function createApplication():Express{
    const app=express()

    //middlewares
    app.use((req, res, next) => {
        const allowedOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173']
        const origin = req.headers.origin

        if (origin && allowedOrigins.includes(origin)) {
            res.header('Access-Control-Allow-Origin', origin)
        }

        res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        res.header('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS')

        if (req.method === 'OPTIONS') return res.sendStatus(204)

        next()
    })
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
