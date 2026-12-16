import mongoose from "mongoose";
import { HttpError } from "../middleware/errors.js";

export const text = (value, field, { min = 1, max = 200, required = true } = {}) => {
    const v = typeof value === "string" ? value.trim() : ""
    if (!v) {
        if (required) throw new HttpError(400, `${field} is required`)
        return ""
    }
    if (v.length < min) throw new HttpError(400, `${field} is too short`)
    if (v.length > max) throw new HttpError(400, `${field} must be at most ${max} characters`)
    return v
}

export const number = (value, field, { min = 0, max = Number.MAX_SAFE_INTEGER, required = true } = {}) => {
    if (value === undefined || value === null || value === "") {
        if (required) throw new HttpError(400, `${field} is required`)
        return null
    }
    const n = Number(value)
    if (!Number.isFinite(n) || n < min || n > max) {
        throw new HttpError(400, `${field} must be a number between ${min} and ${max}`)
    }
    return n
}

export const oneOf = (value, field, options) => {
    if (!options.includes(value)) throw new HttpError(400, `${field} must be one of: ${options.join(", ")}`)
    return value
}

export const objectId = (value, field) => {
    if (typeof value !== "string" || !mongoose.isValidObjectId(value)) {
        throw new HttpError(400, `${field} is invalid`)
    }
    return value
}

export const email = (value, field = "Email") => {
    const v = text(value, field, { max: 120 }).toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw new HttpError(400, `${field} is not valid`)
    return v
}

export const phone = (value, field = "Contact number") => {
    const v = text(value, field, { max: 20 })
    if (!/^\+?[0-9\s-]{8,16}$/.test(v)) throw new HttpError(400, `${field} is not valid`)
    return v
}

const DAY = 24 * 60 * 60 * 1000

// Dates arrive as "YYYY-MM-DD" (or ISO). Pick-up can't be in the past, max 90 days per booking.
export const bookingDates = (pickUpValue, dropOffValue, now = new Date()) => {
    const pickUpDate = new Date(pickUpValue)
    const dropOffDate = new Date(dropOffValue)
    if (Number.isNaN(pickUpDate.getTime()) || Number.isNaN(dropOffDate.getTime())) {
        throw new HttpError(400, "Choose valid pick-up and drop-off dates")
    }
    // Allow "today" in any Indian/UTC timezone overlap
    if (pickUpDate.getTime() < now.getTime() - DAY) {
        throw new HttpError(400, "Pick-up date can't be in the past")
    }
    if (dropOffDate < pickUpDate) {
        throw new HttpError(400, "Drop-off must be on or after pick-up")
    }
    const days = Math.max(1, Math.ceil((dropOffDate - pickUpDate) / DAY))
    if (days > 90) throw new HttpError(400, "Bookings can be at most 90 days long")
    return { pickUpDate, dropOffDate, days }
}
