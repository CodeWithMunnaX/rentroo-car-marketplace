import "dotenv/config"
import connectDB from "./config/mongodb.js"
import connectCloudinary from "./config/cloudinary.js"
import { createApp } from "./app.js"
import { ensureDemoData } from "./seed/demoData.js"
import { ensurePracticeData, isPractice, practiceAuth } from "./practice/practice.js"

await connectDB()
connectCloudinary()

// Keep the sample listings up to date (runs once per demo data version)
try {
    const result = await ensureDemoData()
    if (result) console.log(`Demo data refreshed: ${result.cars} cars, removed ${result.removedCars} old cars`)
} catch (error) {
    console.error("Demo data refresh failed:", error.message)
}

const practice = isPractice()
if (practice) {
    const added = await ensurePracticeData()
    if (added) console.log(`Practice data added: ${added} bookings`)
}

const app = createApp(practice ? { auth: practiceAuth } : {})
const port = process.env.PORT || 4000

const started = () => console.log(`Server is running at http://localhost:${port}`)
// Practice mode answers only to this computer
if (practice) app.listen(port, "127.0.0.1", started)
else app.listen(port, started)
