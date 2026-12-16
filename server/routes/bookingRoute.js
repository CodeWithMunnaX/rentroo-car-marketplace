import express from "express"
import {
    bookingCancel,
    bookingCreate,
    bookingRazorpayOrder,
    bookingRazorpayVerify,
    bookingUpdateStatus,
    checkBookingAvailability,
    getAgencyBookings,
    getUserBookings,
} from "../controllers/bookingController.js"
import { agencyOwner, authUser } from "../middleware/authMiddleware.js"

const bookingRouter = express.Router()

bookingRouter.post("/check-availability", checkBookingAvailability)
bookingRouter.post("/book", authUser, bookingCreate)
bookingRouter.get("/user", authUser, getUserBookings)
bookingRouter.post("/:id/cancel", authUser, bookingCancel)
bookingRouter.get("/agency", authUser, agencyOwner, getAgencyBookings)
bookingRouter.post("/:id/status", authUser, agencyOwner, bookingUpdateStatus)
bookingRouter.post("/razorpay/order", authUser, bookingRazorpayOrder)
bookingRouter.post("/razorpay/verify", authUser, bookingRazorpayVerify)

export default bookingRouter
