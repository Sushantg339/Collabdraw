import express from "express"
import mainRouter from "./routes/main.routes.js"

const app = express()
app.use(express.json())

app.use('/api/v1', mainRouter)

app.listen(3001, ()=>{
    console.log("server is running on port 3001")
})