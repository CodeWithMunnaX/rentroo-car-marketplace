import express from "express"
import rateLimit from "express-rate-limit"
import Message from "../models/Message.js"
import { email, oneOf, text } from "../utils/validate.js"

export const TOPICS = ["Booking help", "Listing my agency", "Report a problem", "Something else"]

const contactRouter = express.Router()

// 5 messages per hour per IP is plenty for a real person
const limiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { success: false, message: "You've sent several messages already. Please try again later." },
})

contactRouter.post("/", limiter, async (req, res) => {
    const body = req.body ?? {}
    // Honeypot field: real people never fill it, simple bots do
    if (body.website) return res.status(201).json({ success: true, message: "Message sent" })
    await Message.create({
        name: text(body.name, "Name", { min: 2, max: 80 }),
        email: email(body.email),
        topic: oneOf(body.topic, "Topic", TOPICS),
        message: text(body.message, "Message", { min: 10, max: 2000 }),
        userId: req.auth?.()?.userId || undefined,
    })
    res.status(201).json({ success: true, message: "Message sent. We'll reply by email." })
})

export default contactRouter
