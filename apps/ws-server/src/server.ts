import "dotenv/config"
import {WebSocketServer} from "ws"
import jwt, { JwtPayload } from "jsonwebtoken"

const PORT =  Number(process.env.PORT)

const JWT_SECRET = process.env.JWT_SECRET

if(!JWT_SECRET){
    throw new Error("JWT_SECRET missing")
}

const wss = new WebSocketServer({port: PORT || 3002})

wss.on("connection", (ws, request)=>{
    const url = request.url
    if(!url){
        return;
    }

    const queryParams = new URLSearchParams(url.split("?")[1])
    const token = queryParams.get("token")

    if(!token){
        ws.close()
        return
    }

    const decoded = jwt.verify(token, JWT_SECRET)

    if(!decoded || !(decoded as JwtPayload).userId){
        ws.close()
        return
    }

    ws.on('message', (data)=>{
        ws.send(`from server : ${data.toString()}`)
    })
})