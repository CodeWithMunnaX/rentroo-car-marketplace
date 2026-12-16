import { clerkClient } from "@clerk/express";
import User from "../models/User.js";
import Agency from "../models/Agency.js";
import { HttpError } from "./errors.js";

// Create the DB user from Clerk if the webhook hasn't synced it yet (e.g. local dev)
const syncUserFromClerk = async (userId) => {
    const clerkUser = await clerkClient.users.getUser(userId)
    const name = [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ")
    const email = clerkUser.primaryEmailAddress?.emailAddress || clerkUser.emailAddresses[0]?.emailAddress || ""
    return User.findOneAndUpdate(
        { _id: userId },
        { $setOnInsert: { _id: userId, email, username: name || clerkUser.username || email.split("@")[0] || "User", image: clerkUser.imageUrl } },
        { upsert: true, new: true }
    )
}

// Signed-in users only. Puts the DB user on req.user.
export const authUser = async (req, res, next) => {
    const userId = req.auth?.()?.userId
    if (!userId) {
        return next(new HttpError(401, "Please sign in to continue"))
    }
    try {
        req.user = (await User.findById(userId)) || (await syncUserFromClerk(userId))
        next()
    } catch (error) {
        next(error)
    }
}

// Signed-in agency owners only. Puts their agency on req.agency.
export const agencyOwner = async (req, res, next) => {
    try {
        const agency = await Agency.findOne({ owner: req.user._id })
        if (!agency) {
            return next(new HttpError(403, "Register your agency first"))
        }
        req.agency = agency
        next()
    } catch (error) {
        next(error)
    }
}
