// Practice mode: try the whole app on your own computer without a Clerk account.
// Started with `npm run practice`. It never runs on a server: see isPractice().
import Agency from "../models/Agency.js"
import Booking from "../models/Booking.js"
import Car from "../models/Car.js"
import User from "../models/User.js"

const CUSTOMER = { _id: "user_practice_customer", username: "Asha Practice", email: "asha@example.com" }
const OWNER_ID = "user_demo_patna" // owner of the sample agency Patliputra Self Drive

const practiceUsers = [CUSTOMER._id, OWNER_ID]

// Off in production, on Render, and as soon as a real Clerk key is set
export const isPractice = (env = process.env) =>
    env.PRACTICE_LOGIN === "on" && env.NODE_ENV !== "production" && !env.RENDER && !env.CLERK_SECRET_KEY

// Takes the place of clerkMiddleware(): the token is "practice:<one of the two sample users>"
export const practiceAuth = (req, res, next) => {
    const token = (req.get("authorization") || "").replace("Bearer practice:", "")
    const userId = practiceUsers.includes(token) ? token : null
    req.auth = () => ({ userId })
    next()
}

const day = (offset) => {
    const d = new Date()
    d.setUTCHours(0, 0, 0, 0)
    d.setUTCDate(d.getUTCDate() + offset)
    return d
}

// title, pick-up day, drop-off day (counted from today), status, paid
const sampleBookings = [
    ["Tata Altroz XZ+", -12, -9, "confirmed", true],
    ["Tata Tiago XZ", -4, -2, "confirmed", true],
    ["Tata Altroz XZ+", 3, 6, "confirmed", false],
    ["Mahindra KUV100 NXT", 5, 7, "pending", false],
    ["Tata Tiago XZ", 9, 10, "cancelled", false],
]

// Adds one customer with five bookings, only if the customer has no bookings yet
export const ensurePracticeData = async () => {
    await User.updateOne({ _id: CUSTOMER._id }, { $setOnInsert: CUSTOMER }, { upsert: true })
    if (await Booking.exists({ user: CUSTOMER._id })) return 0
    const agency = await Agency.findOne({ owner: OWNER_ID })
    if (!agency) return 0
    const cars = await Car.find({ agency: agency._id.toString() })
    const bookings = sampleBookings.flatMap(([title, from, to, status, isPaid]) => {
        const car = cars.find((c) => c.title === title)
        return car ? [{
            user: CUSTOMER._id,
            car: car._id.toString(),
            agency: agency._id.toString(),
            pickUpDate: day(from),
            dropOffDate: day(to),
            totalPrice: car.price.rent * (to - from),
            status,
            isPaid,
        }] : []
    })
    await Booking.create(bookings, { ordered: true })
    return bookings.length
}
