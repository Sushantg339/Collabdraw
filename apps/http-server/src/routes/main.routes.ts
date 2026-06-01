import express, { Router } from "express"
import authRouter from "./auth.routes.js"
import chatRouter from "./chat.routes.js"
import roomRouter from "./room.routes.js"

const mainRouter: Router = express.Router()

mainRouter.use('/auth', authRouter)
mainRouter.use('/chat', chatRouter)
mainRouter.use('/room', roomRouter)

export default mainRouter