import express from "express"
import cors from "cors"
import helmet from "helmet"
import rateLimit from "express-rate-limit"
import { clerkMiddleware } from "@clerk/express"
import clerkWebhooks from "./controllers/clerkWebhooks.js"
import userRouter from "./routes/userRoute.js"
import agencyRouter from "./routes/agencyRoute.js"
import carRouter from "./routes/carRoute.js"
import bookingRouter from "./routes/bookingRoute.js"
import contactRouter from "./routes/contactRoute.js"
import { errorHandler, notFound } from "./middleware/errors.js"

// Comma-separated list in CLIENT_URL, e.g. "https://rentroo.codewithmunnax.com,http://localhost:5173"
export const allowedOrigins = (process.env.CLIENT_URL || "https://rentroo.codewithmunnax.com,http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim().replace(/\/$/, ""))
    .filter(Boolean)

// `auth` is injectable so tests can sign requests in without Clerk
export const createApp = ({ auth = clerkMiddleware() } = {}) => {
    const app = express()
    app.set("trust proxy", 1) // Render / Vercel sit behind one proxy

    app.use(helmet())
    app.use(cors({
        origin: (origin, done) => {
            // Same-origin requests, curl and health checks send no Origin header
            if (!origin || allowedOrigins.includes(origin)) return done(null, true)
            done(null, false)
        },
    }))

    // Clerk signs the raw body, so the webhook must see it before JSON parsing
    app.post("/api/clerk", express.raw({ type: "application/json", limit: "1mb" }), clerkWebhooks)

    app.use(express.json({ limit: "100kb" }))
    app.use("/api", rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 300,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: { success: false, message: "Too many requests. Please try again in a few minutes." },
    }))
    app.use(auth)

    app.use("/api/user", userRouter)
    app.use("/api/agencies", agencyRouter)
    app.use("/api/cars", carRouter)
    app.use("/api/bookings", bookingRouter)
    app.use("/api/contact", contactRouter)

    // Health check used by Render
    app.get("/", (req, res) => res.json({ success: true, message: "Rentroo API is running" }))

    app.use(notFound)
    app.use(errorHandler)
    return app
}
