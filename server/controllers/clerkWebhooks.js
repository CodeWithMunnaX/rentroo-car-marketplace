import { Webhook } from "svix";
import User from "../models/User.js";

const toUser = (data) => {
    const email = data.email_addresses?.find((e) => e.id === data.primary_email_address_id)?.email_address
        || data.email_addresses?.[0]?.email_address || ""
    const name = [data.first_name, data.last_name].filter(Boolean).join(" ")
    return {
        _id: data.id,
        email,
        username: name || data.username || email.split("@")[0] || "User",
        image: data.image_url || "",
    }
}

// Keeps our users collection in sync with Clerk [POST "/api/clerk"]
const clerkWebhooks = async (req, res) => {
    const payload = Buffer.isBuffer(req.body) ? req.body.toString("utf8") : JSON.stringify(req.body ?? {})
    let event
    try {
        event = new Webhook(process.env.CLERK_WEBHOOK_SECRET).verify(payload, {
            "svix-id": req.headers["svix-id"],
            "svix-timestamp": req.headers["svix-timestamp"],
            "svix-signature": req.headers["svix-signature"],
        })
    } catch {
        return res.status(400).json({ success: false, message: "Invalid webhook signature" })
    }

    const { data, type } = event
    switch (type) {
        case "user.created":
        case "user.updated":
            await User.findByIdAndUpdate(data.id, toUser(data), { upsert: true, setDefaultsOnInsert: true })
            break
        case "user.deleted":
            await User.findByIdAndDelete(data.id)
            break
        default:
            break
    }
    res.json({ success: true, message: "Webhook received" })
}

export default clerkWebhooks
