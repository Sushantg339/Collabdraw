import express, { Router } from "express"
import { createRoomController, getRoomFromSlugController } from "../controllers/room.controller.js"

const roomRouter: Router = express.Router()

roomRouter.post('/', createRoomController)
roomRouter.get('/:slug', getRoomFromSlugController)

export default roomRouter