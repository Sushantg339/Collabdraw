import axios from "axios";
import { HTTP_BACKEND_URL } from "../config";
import ChatRoomClient from "./ChatRoomClient";

export async function getChats(roomId: string){
    const res = await axios.get(`${HTTP_BACKEND_URL}/api/v1/chat/?roomId=${roomId}`)
    return res.data.data
}

export async function ChatRoom({id} : {id: string}){
    const messages = await getChats(id)
    return <ChatRoomClient messages={messages} id={id}/>
}