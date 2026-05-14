import type { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '../auth/utils/token.js'

export function authenticationMiddleware() {
    return function (req: Request, res: Response, next: NextFunction) {
        const header = req.headers['authorization']
        //if (!header) next()

        if (!header?.startsWith('Bearer ')) {
            //return res.status(400).json({ error: 'authorization header must start with Bearer' })
           return next()

        }

        const token = header.split(' ')[1]

        if (!token) return res.status(400).json({ error: 'authorization header must start with Bearer and followed by token' })

        try {
            const user = verifyAccessToken(token)

            // @ts-ignore
            req.user = user

        } catch (err) {
            // IMPORTANT: don't crash server
            return res.status(401).json({
                error: 'invalid or expired token'
            })
        }

        next()
    }
}

export function restrictToAuthenticatedUser() {
    return function (req: Request, res: Response, next: NextFunction) {
        // @ts-ignore
        if (!req.user) return res.status(401).json({ error: 'Authentication Required' })
        return next()
    }
}