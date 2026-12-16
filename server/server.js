import "dotenv/config"
import connectDB from "./config/mongodb.js"
import connectCloudinary from "./config/cloudinary.js"
import { createApp } from "./app.js"

await connectDB()
connectCloudinary()

const app = createApp()
const port = process.env.PORT || 4000

app.listen(port, () => console.log(`Server is running at http://localhost:${port}`))
