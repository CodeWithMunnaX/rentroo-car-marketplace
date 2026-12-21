import "dotenv/config"
import connectDB from "./config/mongodb.js"
import connectCloudinary from "./config/cloudinary.js"
import { createApp } from "./app.js"
import { ensureDemoData } from "./seed/demoData.js"

await connectDB()
connectCloudinary()

// Keep the sample listings up to date (runs once per demo data version)
try {
    const result = await ensureDemoData()
    if (result) console.log(`Demo data refreshed: ${result.cars} cars, removed ${result.removedCars} old cars`)
} catch (error) {
    console.error("Demo data refresh failed:", error.message)
}

const app = createApp()
const port = process.env.PORT || 4000

app.listen(port, () => console.log(`Server is running at http://localhost:${port}`))
