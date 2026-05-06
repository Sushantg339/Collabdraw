import { RequestHandler } from "express"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

import {prisma} from "@repo/db/client"
import {signupSchema, loginSchema} from "@repo/common/schema"


const JWT_SECRET = process.env.JWT_SECRET 

if(!JWT_SECRET){
    throw new Error("JWT_SECRET missing")
}


export const signupController: RequestHandler = async(req, res)=>{
    try {

        const parsed = signupSchema.safeParse(req.body)

        if(!parsed.success){
            return res.status(400).json({
                message: "Invalid schema"
            })
        }

        const {fullName, email, password, photo} = parsed.data

        const isUser = await prisma.user.findUnique({
            where:{
                email
            }
        })

        if(isUser){
            return res.status(403).json({
                message: "user already exist"
            })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await prisma.user.create({
            data:{
                fullName,
                email,
                password: hashedPassword,
                photo
            },
            select:{
                id: true,
                fullName: true,
                email: true
            }
        })

        const token = jwt.sign({userId: user.id, email: user.email}, JWT_SECRET, {expiresIn: '7d'})

        return res.status(201).json({
            message: "User created successfully",
            data:{...user, token}
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message : "Internal server error"
        })
    }
}

export const loginController: RequestHandler = async(req, res)=>{
    try {

        const parsed = loginSchema.safeParse(req.body)

        if(!parsed.success){
            return res.status(400).json({
                message: "Invalid schema"
            })
        }

        const { email, password } = parsed.data

        const user = await prisma.user.findUnique({
            where: {
                email
            }
        })

        if(!user){
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const isPasswordvalid = await bcrypt.compare(password, user.password)

        if(!isPasswordvalid){
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const token = jwt.sign({userId: user.id, email: user.email}, JWT_SECRET, {expiresIn: '7d'})

        return res.status(200).json({
            message: "user loggedin successfully",
            data: token
        })

    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message : "Internal server error"
        })
    }
}

