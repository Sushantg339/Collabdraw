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

export const getChatsController: RequestHandler = async(req, res)=>{
    try {
        const roomIdRaw = req.query.roomId
        const roomId = Number(roomIdRaw)

        if(!roomIdRaw || Number.isNaN(roomId)){
            return res.status(400).json({
                message: "Room Id is missing or invalid"
            })
        }

        const room = await prisma.room.findUnique({
            where: {
                id: roomId
            }
        })

        if(!room){
            return res.status(404).json({
                message: "Chat Room not found"
            })
        }

        const chats = await prisma.chat.findMany({
            where:{
                roomId
            },
            take: 50,
            orderBy:{
                createdAt: "desc"
            }
        })

        return res.status(200).json({
            message: "chats fetched successfully",
            data: chats
        })
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message : "Internal server error"
        })
    }
}