"use client"

import { useEffect, useState } from "react"
import { useSocket } from "../hooks/useScoket"

export default function ChatRoomClient({messages, id} : {messages: {message: string}[], id: string}){
    const [chats, setChats] = useState<typeof messages>(messages)
    const [currentMessage, setCurrentMessage] = useState<string>("")
    const {socket, loading} = useSocket()

    useEffect(()=>{
        if(socket && !loading){

            socket.send(JSON.stringify({
                type: "join_room",
                roomId: id
            }))

            socket.onmessage = (e)=>{
                const parsedData = JSON.parse(e.data)
                if(parsedData.type === "chat"){
                    setChats(c => [...c, {message: parsedData.message}])
                }
            }
        }
    }, [socket, loading, id])

    return <div>
        {chats.map((m, i) => (<div key={i}>{m.message}</div>))}

        <input type="text" value={currentMessage} onChange={(e)=>{setCurrentMessage(e.target.value)}}/>
        <button onClick={()=>{
            socket?.send(JSON.stringify({
                type: "chat",
                message: currentMessage,
                roomId: id
            }))

            setCurrentMessage("")
        }}>Send Message</button>
    </div>
}