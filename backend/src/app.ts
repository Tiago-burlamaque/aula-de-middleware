import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import { router } from './routes/auth'

export const app = express()

app.use(cors())
app.use(express.json())
app.use(cookieParser()) // Serve para tratar os cookies
app.use('/auth', router)
