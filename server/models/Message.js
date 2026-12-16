import mongoose from "mongoose";

// Messages sent from the Contact page
const messageSchema = mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true },
    topic: { type: String, required: true },
    message: { type: String, required: true },
    userId: { type: String },
}, { timestamps: true })

const Message = mongoose.model("Message", messageSchema)

export default Message
