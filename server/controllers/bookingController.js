import crypto from "crypto";
import Razorpay from "razorpay";
import Booking from "../models/Booking.js";
import Car from "../models/Car.js";
import transporter from "../config/nodemailer.js";
import { HttpError } from "../middleware/errors.js";
import { oneAtATime } from "../utils/oneAtATime.js";
import { bookingDates, objectId, oneOf } from "../utils/validate.js";

const CURRENCY = process.env.CURRENCY || "₹"

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
))

// A car is free when no active (not cancelled) booking overlaps the dates
const isCarFree = async ({ car, pickUpDate, dropOffDate }) => {
    const clash = await Booking.exists({
        car,
        status: { $ne: "cancelled" },
        pickUpDate: { $lte: dropOffDate },
        dropOffDate: { $gte: pickUpDate },
    })
    return !clash
}

const findRentableCar = async (carId) => {
    const car = await Car.findById(objectId(carId, "Car")).populate("agency")
    if (!car || !car.isAvailable) throw new HttpError(404, "This car is not available right now")
    if (!car.price?.rent) throw new HttpError(400, "This car is listed for sale only")
    return car
}

// CHECK DATES [POST "/api/bookings/check-availability"] (public)
export const checkBookingAvailability = async (req, res) => {
    const { car, pickUpDate, dropOffDate } = req.body ?? {}
    const carDoc = await findRentableCar(car)
    const dates = bookingDates(pickUpDate, dropOffDate)
    const isAvailable = await isCarFree({ car: carDoc._id.toString(), ...dates })
    res.json({ success: true, isAvailable, days: dates.days, totalPrice: carDoc.price.rent * dates.days })
}

// CREATE A BOOKING [POST "/api/bookings/book"]
export const bookingCreate = async (req, res) => {
    const { car, pickUpDate, dropOffDate } = req.body ?? {}
    const carData = await findRentableCar(car)
    const dates = bookingDates(pickUpDate, dropOffDate)

    if (carData.agency?.owner === req.user._id) {
        throw new HttpError(400, "You can't book a car from your own agency")
    }

    // Price always comes from the database, never from the browser
    const totalPrice = carData.price.rent * dates.days
    // Two people can press "Book" in the same moment: check and save one request at a time per car
    const booking = await oneAtATime(carData._id.toString(), async () => {
        if (!(await isCarFree({ car: carData._id.toString(), ...dates }))) {
            throw new HttpError(409, "This car is already booked for those dates")
        }
        return Booking.create({
            user: req.user._id,
            car: carData._id.toString(),
            agency: carData.agency._id.toString(),
            pickUpDate: dates.pickUpDate,
            dropOffDate: dates.dropOffDate,
            totalPrice,
        })
    })

    // Email is best-effort: a missing SMTP setup must not fail the booking
    if (process.env.SMTP_USER && process.env.SENDER_EMAIL) {
        transporter.sendMail({
            from: process.env.SENDER_EMAIL,
            to: req.user.email,
            subject: `Booking received: ${carData.title}`,
            html: `
              <h2>Your booking details</h2>
              <ul>
                <li><strong>Booking ID:</strong> ${booking._id}</li>
                <li><strong>Car:</strong> ${escapeHtml(carData.title)}</li>
                <li><strong>Agency:</strong> ${escapeHtml(carData.agency.name)} (${escapeHtml(carData.agency.contact)})</li>
                <li><strong>Pick-up address:</strong> ${escapeHtml(carData.address)}</li>
                <li><strong>Dates:</strong> ${booking.pickUpDate.toDateString()} to ${booking.dropOffDate.toDateString()}</li>
                <li><strong>Total:</strong> ${CURRENCY}${booking.totalPrice} for ${dates.days} day(s)</li>
              </ul>
              <p>You can pay online or at pick-up from My Bookings.</p>`,
        }).catch((error) => console.log("Booking email not sent:", error.message))
    }

    res.status(201).json({ success: true, message: "Booking created", id: booking._id, totalPrice, days: dates.days })
}

// Razorpay client (test or live is decided by the keys in the environment)
const getRazorpay = () => {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        throw new HttpError(503, "Online payment is not set up yet. You can pay at pick-up.")
    }
    return new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET })
}

// Mark bookings paid when Razorpay captured the payment but the browser never
// reached our verify call (tab closed, network drop, etc.)
const reconcileRazorpayPayments = async (filter) => {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return
    try {
        const pending = await Booking.find({ ...filter, isPaid: false, status: { $ne: "cancelled" }, razorpayOrderId: { $exists: true } })
        for (const booking of pending) {
            const order = await getRazorpay().orders.fetch(booking.razorpayOrderId)
            if (order.status === "paid") {
                booking.isPaid = true
                booking.paymentMethod = "Razorpay"
                booking.status = "confirmed"
                await booking.save()
            }
        }
    } catch (error) {
        console.log("Razorpay reconcile failed:", error.error?.description || error.message)
    }
}

// YOUR BOOKINGS [GET "/api/bookings/user"]
export const getUserBookings = async (req, res) => {
    await reconcileRazorpayPayments({ user: req.user._id })
    const bookings = await Booking.find({ user: req.user._id })
        .populate({ path: "car" })
        .populate("agency", "name city contact email")
        .sort({ createdAt: -1 })
    res.json({ success: true, bookings })
}

// CANCEL YOUR UNPAID BOOKING [POST "/api/bookings/:id/cancel"]
export const bookingCancel = async (req, res) => {
    const id = objectId(req.params.id, "Booking id")
    const booking = await Booking.findOne({ _id: id, user: req.user._id })
    if (!booking) throw new HttpError(404, "Booking not found")
    if (booking.status === "cancelled") throw new HttpError(400, "Booking is already cancelled")
    if (booking.isPaid) throw new HttpError(400, "Paid bookings are cancelled by the agency. Please call them.")
    booking.status = "cancelled"
    await booking.save()
    res.json({ success: true, message: "Booking cancelled" })
}

// AGENCY DASHBOARD [GET "/api/bookings/agency"]
export const getAgencyBookings = async (req, res) => {
    const agencyId = req.agency._id.toString()
    await reconcileRazorpayPayments({ agency: agencyId })
    const bookings = await Booking.find({ agency: agencyId })
        .populate("car")
        .populate("agency", "name city")
        .populate("user", "username email image")
        .sort({ createdAt: -1 })
    const active = bookings.filter((b) => b.status !== "cancelled")
    const totalRevenue = active.reduce((sum, b) => sum + (b.isPaid ? b.totalPrice : 0), 0)
    res.json({
        success: true,
        dashboardData: {
            totalBookings: active.length,
            pendingBookings: active.filter((b) => b.status === "pending").length,
            totalRevenue,
            bookings,
        },
    })
}

// AGENCY CONFIRMS OR CANCELS A BOOKING [POST "/api/bookings/:id/status"]
export const bookingUpdateStatus = async (req, res) => {
    const id = objectId(req.params.id, "Booking id")
    const status = oneOf(req.body?.status, "Status", ["confirmed", "cancelled"])
    const booking = await Booking.findOne({ _id: id, agency: req.agency._id.toString() })
    if (!booking) throw new HttpError(404, "Booking not found in your agency")
    if (booking.status === "cancelled") throw new HttpError(400, "Booking is already cancelled")
    booking.status = status
    await booking.save()
    res.json({ success: true, message: status === "confirmed" ? "Booking confirmed" : "Booking cancelled" })
}

// CREATE RAZORPAY ORDER [POST "/api/bookings/razorpay/order"]
export const bookingRazorpayOrder = async (req, res) => {
    const bookingId = objectId(req.body?.bookingId, "Booking id")
    const booking = await Booking.findOne({ _id: bookingId, user: req.user._id })
    if (!booking) throw new HttpError(404, "Booking not found")
    if (booking.status === "cancelled") throw new HttpError(400, "This booking was cancelled")
    if (booking.isPaid) throw new HttpError(400, "Booking already paid")

    const razorpay = getRazorpay()
    const carData = await Car.findById(booking.car).populate("agency")
    let order
    try {
        order = await razorpay.orders.create({
            amount: Math.round(booking.totalPrice * 100), // paise
            currency: "INR",
            receipt: booking._id.toString(),
            notes: { bookingId: booking._id.toString(), car: carData?.title || "" },
        })
    } catch (error) {
        console.log("Razorpay order failed:", error.error?.description || error.message)
        throw new HttpError(502, "Payment service is not responding. Please try again.")
    }
    booking.razorpayOrderId = order.id
    await booking.save()

    res.json({
        success: true,
        order: { id: order.id, amount: order.amount, currency: order.currency },
        key: process.env.RAZORPAY_KEY_ID,
        agencyName: carData?.agency?.name || "Rentroo",
        carTitle: carData?.title || "",
    })
}

// VERIFY RAZORPAY PAYMENT [POST "/api/bookings/razorpay/verify"]
export const bookingRazorpayVerify = async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {}
    const bookingId = objectId(req.body?.bookingId, "Booking id")
    if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every((v) => typeof v === "string" && v.length < 200)) {
        throw new HttpError(400, "Payment details are missing")
    }
    const secret = process.env.RAZORPAY_KEY_SECRET
    if (!secret) throw new HttpError(503, "Online payment is not set up yet")

    const expected = crypto.createHmac("sha256", secret).update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex")
    const valid = expected.length === razorpay_signature.length &&
        crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(razorpay_signature))
    if (!valid) throw new HttpError(400, "Payment verification failed")

    // The signed order must be the one we created for this booking
    const booking = await Booking.findOne({ _id: bookingId, user: req.user._id, razorpayOrderId: razorpay_order_id })
    if (!booking) throw new HttpError(404, "Order does not match this booking")

    booking.isPaid = true
    booking.paymentMethod = "Razorpay"
    booking.status = "confirmed"
    booking.razorpayPaymentId = razorpay_payment_id
    await booking.save()
    res.json({ success: true, message: "Payment successful" })
}
