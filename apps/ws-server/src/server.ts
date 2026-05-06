import "dotenv/config"
import { WebSocketServer, WebSocket } from "ws"
import jwt, { JwtPayload } from "jsonwebtoken"
import { prisma } from "@repo/db/client"

const PORT = Number(process.env.PORT)
const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
    throw new Error("JWT_SECRET missing")
}

const wss = new WebSocketServer({ port: PORT || 3002 })

// Room-based structure
const rooms = new Map<string, Set<WebSocket>>()

// Auth check
const checkUser = (token: string): string | null => {
    try {
        const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload

        if (!decoded || !decoded.userId) {
            return null
        }

        return decoded.userId
    } catch {
        return null
    }
}

wss.on("connection", (ws, request) => {
    // Safe URL parsing
    const fullUrl = new URL(request.url!, "http://localhost")
    const token = fullUrl.searchParams.get("token")

    if (!token) {
        ws.close()
        return
    }

    const userId = checkUser(token)

    if (!userId) {
        console.log("unauthorized")
        ws.close()
        return
    }

    console.log("User connected:", userId)

    ws.on("message", async (data) => {
        let parsedData: any

        try {
            parsedData = JSON.parse(data.toString())
        } catch {
            return
        }

        // Guard
        if (!parsedData.roomName) return

        const roomName = String(parsedData.roomName).trim().toLowerCase()

        // ======================
        // JOIN ROOM
        // ======================
        if (parsedData.type === "join_room") {
            const room = await prisma.room.findUnique({
                where: {
                    slug: roomName
                }
            })

            if(!room){
                ws.send(JSON.stringify({
                    type: "error",
                    message: "Room not found"
                }))
                return
            }

            if (!rooms.has(roomName)) {
                rooms.set(roomName, new Set())
            }

            rooms.get(roomName)!.add(ws)

            ws.send(JSON.stringify({
                type: "joined",
                roomName
            }))

            console.log(`User ${userId} joined ${roomName}`)
        }

        // ======================
        // LEAVE ROOM
        // ======================
        if (parsedData.type === "leave_room") {
            rooms.get(roomName)?.delete(ws)

            console.log(`User ${userId} left ${roomName}`)
        }

        // ======================
        // CHAT MESSAGE
        // ======================
        if (parsedData.type === "chat") {
            const message = parsedData.message

            if (!message) return

            // 🔍 DB check
            const room = await prisma.room.findUnique({
                where: { slug: roomName }
            })

            if (!room) {
                console.log("Room not found:", roomName)
                return
            }

            // 💾 Save chat
            await prisma.chat.create({
                data: {
                    message,
                    roomId: room.id,
                    userId
                }
            })

            // 📡 Broadcast
            const clients = rooms.get(roomName)

            if (!clients) return

            clients.forEach((client) => {
                if (client.readyState === WebSocket.OPEN) {
                    client.send(JSON.stringify({
                        type: "chat",
                        message,
                        roomName
                    }))
                }
            })
        }
    })

    // ======================
    // CLEANUP ON DISCONNECT
    // ======================
    ws.on("close", () => {
        rooms.forEach((clients, room) => {
            clients.delete(ws)

            // Optional: empty room cleanup
            if (clients.size === 0) {
                rooms.delete(room)
            }
        })

        console.log("User disconnected:", userId)
    })
})