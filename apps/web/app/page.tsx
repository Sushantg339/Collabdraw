"use client"
import { useRouter } from "next/navigation"
import { useState } from "react"

export default function Home(){
  const [roomName, setRoomname] = useState("")
  const router = useRouter()

  return (
    <div>
      <input value={roomName} onChange={(e)=> setRoomname(e.target.value)} type="text" name="roomName" id="roomName" placeholder="Enter the Slug/Room Name"/>
      <button onClick={()=> router.push(`/room/${roomName}`)}>join Room</button>
    </div>
  )
}