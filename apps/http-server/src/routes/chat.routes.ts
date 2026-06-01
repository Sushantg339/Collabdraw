import express, { Router } from "express"
import { authMiddleware } from "../middlewares/auth.middleware.js"
import { getChatsController } from "../controllers/chat.controller.js"

const chatRouter: Router = express.Router()


// chatRouter.use(authMiddleware)
chatRouter.get('/', getChatsController)



export default chatRouter