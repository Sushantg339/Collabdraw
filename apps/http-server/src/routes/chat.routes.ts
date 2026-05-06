import express, { Router } from "express"
import { authMiddleware } from "../middlewares/auth.middleware.js"
import { createRoomController, getChatsController } from "../controllers/chat.controller.js"

const chatRouter: Router = express.Router()

chatRouter.use(authMiddleware)

chatRouter.get('/', getChatsController)
chatRouter.post('/create-room', createRoomController)



export default chatRouter