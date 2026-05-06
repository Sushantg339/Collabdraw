import { RequestHandler } from "express";
import jwt, { JwtPayload } from "jsonwebtoken"

const JWT_SECRET = process.env.JWT_SECRET 

if(!JWT_SECRET){
    throw new Error("JWT_SECRET missing")
}

declare global{
    namespace Express{
        interface Request{
            user?:{
                userId: string,
                email: string
            }
        }
    }
}

export const authMiddleware: RequestHandler = async(req , res , next)=>{
    try {
        const authHeader = req.headers.authorization
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                message : "Auth header is missing"
            })
        }

        const token = authHeader.split(" ")[1]

        if(!token){
            return res.status(401).json({
                message : "Auth token is missing"
            })
        }

        const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload

        req.user = {
            userId: decoded.userId,
            email: decoded.email
        }

        next()
    } catch (error) {
        console.log(error)
        return res.status(401).json({
            message: "Unauthorized! Login/Signup again"
        })
    }
}