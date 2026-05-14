import type { Request, Response } from 'express'
import { randomBytes, createHmac } from 'node:crypto'
import { signinPayloadModel, signupPayloadModel } from './models.js'
import { db } from '../../db/index.js'
import { usersTable } from '../../db/schema/user.schema.js'
import { eq } from 'drizzle-orm'
import { generateRefreshToken, generateAccessToken, verifyAccessToken, verifyRefreshToken, hashedToken } from './utils/token.js'
import type { UserTokenPayload } from './utils/token.js'


class AuthenticationController {
    public async handleSignup(req: Request, res: Response) {
        const validationResult = await signupPayloadModel.safeParseAsync(req.body)

        if (validationResult.error) return res.status(400).json({ message: 'body validation failed', error: validationResult.error.issues })

        const { username, email, password } = validationResult.data

        const userEmailResult = await db.select().from(usersTable).where(eq(usersTable.email, email))

        if (userEmailResult.length > 0) return res.status(400).json({ error: 'duplicate entry', message: `user with email ${email} already exists` })

        const salt = randomBytes(32).toString('hex')
        const hash = createHmac('sha256', salt).update(password).digest('hex')

        const [result] = await db.insert(usersTable).values({
            username,
            email,
            password: hash,
            salt
        }).returning({ id: usersTable.id })

        return res.status(201).json({ message: 'user has been created successfully', data: { id: result?.id } })
    }

    public async handleSignin(req: Request, res: Response) {
        const validationResult = await signinPayloadModel.safeParseAsync(req.body)

        if (validationResult.error) return res.status(400).json({ message: 'body validation failed', error: validationResult.error.issues })

        const { email, password } = validationResult.data

        const [userSelect] = await db.select().from(usersTable).where(eq(usersTable.email, email))

        if (!userSelect) return res.status(404).json({ message: `user with email ${email} does not exists` })

        const salt = userSelect.salt!
        const hash = createHmac('sha256', salt).update(password).digest('hex')

        if (userSelect.password !== hash) return res.status(400).json({ message: `email or password is incorrect` })

        //const token = createUserToken({ id: userSelect.id })
        const accessToken = generateAccessToken({ id: userSelect.id })
        const refreshToken = generateRefreshToken({ id: userSelect.id })

        await db
            .update(usersTable)
            .set({
                refreshToken: hashedToken(refreshToken)
            })
            .where(eq(usersTable.id, userSelect.id))

        userSelect.refreshToken = hashedToken(refreshToken)

        return res.json({ message: 'Signin Success', data: { accessToken, refreshToken } })

    }

    public async handleRefresh(req: Request, res: Response) {
        const { refreshToken } = req.body

        if (!refreshToken)
            return res.status(401).json({ message: "Refresh token missing" })

        try {
            const decoded = verifyRefreshToken(refreshToken) as UserTokenPayload

            const [user] = await db
                .select()
                .from(usersTable)
                .where(eq(usersTable.id, decoded.id))

            if (!user)
                return res.status(401).json({ message: "User not found" })

            // compare hashed token with DB
            if (user.refreshToken !== hashedToken(refreshToken)) {
                return res.status(401).json({ message: "Invalid refresh token" })
            }

            const newAccessToken = generateAccessToken({ id: user.id })

            return res.json({
                accessToken: newAccessToken
            })

        } catch (err) {
            return res.status(401).json({ message: "Invalid refresh token" })
        }
    }

    public async handleMe(req: Request, res: Response) {
        // @ts-ignore
        const { id } = req.user! as UserTokenPayload

        const [userResult] = await db.select().from(usersTable).where(eq(usersTable.id, id))

        return res.json({
            username: userResult?.username,
            email: userResult?.email
        })
    }

    public async handleLogout(req: Request, res: Response) {
        // @ts-ignore
        const { id } = req.user!

        await db
            .update(usersTable)
            .set({ refreshToken: null })
            .where(eq(usersTable.id, id))

        return res.status(200).json({ message: "Logged out" })
    }
}

export default AuthenticationController