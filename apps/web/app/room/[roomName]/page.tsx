import axios from "axios"
import { HTTP_BACKEND_URL } from "../../config"
import { ChatRoom } from "../../components/ChatRoom";
async function getRoomId(slug: string){
    const res = await axios.get(`${HTTP_BACKEND_URL}/api/v1/room/${slug}`)
    return res.data.data?.id
}

export default async function ChatRoom1({params}: {params: Promise<{ roomName: string }>;}) {

    const { roomName } = await params;

    const roomId = await getRoomId(roomName);

    return <ChatRoom id={roomId}/>
}