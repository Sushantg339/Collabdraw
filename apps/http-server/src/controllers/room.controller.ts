import { createRoomSchema } from "@repo/common/schema";
import { prisma } from "@repo/db/client";
import { RequestHandler } from "express";


export const createRoomController: RequestHandler = async(req, res)=>{
    try {
        const userId = req.user?.userId

        if(!userId){
            return res.status(401).json({
                message : "Unauthorized"
            })
        }

        const parsed = createRoomSchema.safeParse(req.body)

        if(!parsed.success){
            return res.status(400).json({
                message: "Invalid schema"
            })
        }

        const { slug } = parsed.data

        const isRoom = await prisma.room.findFirst({
            where:{
                ownerId: userId,
                slug
            }
        })

        if(isRoom){
            return res.status(400).json({
                message : "Room already exists wuth same name"
            })
        }

        const room = await prisma.room.create({
            data:{
                slug,
                ownerId: userId
            }
        })

        return res.status(201).json({
            message: "Room created successfully",
            data: room
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message : "Internal server error"
        })
    }
}



export const getRoomFromSlugController: RequestHandler = async(req, res)=>{
    try {
        const slug = req.params.slug as string
        const room = await prisma.room.findUnique({
            where: {
                slug
            }
        })

        return res.status(200).json({
            message: "room details fetched",
            data: room
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message : "Internal server error"
        })
    }
}