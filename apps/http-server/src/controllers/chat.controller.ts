import { prisma } from "@repo/db/client";
import { RequestHandler } from "express";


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

