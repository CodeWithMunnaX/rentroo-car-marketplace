import User from "../models/User.js";
import Agency from "../models/Agency.js";
import { HttpError } from "../middleware/errors.js";
import { email, phone, text } from "../utils/validate.js";

// REGISTER AN AGENCY FOR THE SIGNED-IN USER [POST "/api/agencies"]
export const agencyReg = async (req, res) => {
    const body = req.body ?? {}
    const data = {
        name: text(body.name, "Agency name", { min: 3, max: 80 }),
        email: email(body.email, "Agency email"),
        address: text(body.address, "Address", { min: 5, max: 200 }),
        contact: phone(body.contact),
        city: text(body.city, "City", { max: 60 }),
        owner: req.user._id,
    }
    if (await Agency.exists({ owner: data.owner })) {
        throw new HttpError(409, "You have already registered an agency")
    }
    await Agency.create(data)
    await User.findByIdAndUpdate(data.owner, { role: "agencyOwner" })
    res.status(201).json({ success: true, message: "Agency registered" })
}
