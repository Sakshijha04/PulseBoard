import jwt from 'jsonwebtoken'
import crypto from "crypto";

export interface UserTokenPayload {
    id: string
}
const JWT_ACCESS_EXPIRES_IN='15m'
const JWT_REFRESH_EXPIRES_IN='7d'

// const JWT_SECRET = 'myjwtsecret'

// export function createUserToken(payload: UserTokenPayload) {
//     const token = JWT.sign(payload, JWT_SECRET)
//     return token
// }

// export function verifyUserToken(token: string) {
//     try {
//         const payload = JWT.verify(token, JWT_SECRET) as UserTokenPayload
//         return payload
//     } catch (error) {
//         return null
//     }
// }
export const generateAccessToken=(payload:UserTokenPayload)=>{
    return jwt.sign(payload,process.env.JWT_ACCESS_SECRET! ,{
        expiresIn:JWT_ACCESS_EXPIRES_IN || '15m'
    })
}

export const verifyAccessToken = (token:string)=>{
    return jwt.verify(token,process.env.JWT_ACCESS_SECRET!)

}

export const generateRefreshToken=(payload:UserTokenPayload)=>{
    return jwt.sign(payload,process.env.JWT_REFRESH_SECRET! ,{
        expiresIn:JWT_REFRESH_EXPIRES_IN || '7d'
    })
}
export const verifyRefreshToken = (token:string)=>{
    return jwt.verify(token,process.env.JWT_REFRESH_SECRET!)

}



export const hashedToken = (value: string): string => {
    return crypto.createHash("sha256").update(value).digest("hex");
};