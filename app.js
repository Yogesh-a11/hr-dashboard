import express from 'express'
import 'dotenv/config'
import { connectDB } from './config/db.js'
import hrRouter from './routes/hrDashboardRoute.js'

const app = express()

app.use(express.json())
connectDB()

app.use('/api/v1/hr', hrRouter )


app.listen(3000, () => 
    console.log('Server running on port 3000')
)