import {z} from "zod"

export const signupSchema = z.object({
    fullName: z.string().min(3),
    email : z.email(),
    password: z.string().min(8),
    photo: z.url().optional()
})

export const loginSchema = z.object({
    email: z.email(),
    password: z.string().min(8)
})

export const createRoomSchema = z.object({
    slug: z.string().min(1)
})

export const createChatSchema = z.object({
    message: z.string().trim()
})