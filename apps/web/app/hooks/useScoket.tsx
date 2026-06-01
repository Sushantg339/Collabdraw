import { useEffect, useState } from "react";
import { WS_BACKEND_URL } from "../config";

export function useSocket(){
    const [loading, setLoading] = useState(true)
    const [socket, setSocket] = useState<WebSocket | null>(null)

    const ws = new WebSocket(WS_BACKEND_URL)

    useEffect(()=>{
        ws.onopen = ()=>{
            setLoading(false)
            setSocket(ws)
        }

        return (ws.onclose = ()=>{
            setLoading(true)
            setSocket(null)
        })
    }, [])
    
    return {socket, loading}
    
}