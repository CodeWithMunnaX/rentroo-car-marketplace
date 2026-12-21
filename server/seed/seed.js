// Resets the demo listings by hand:
//
//   npm run seed
//
// The server also does this by itself on start whenever DEMO_DATA_VERSION in
// seed/demoData.js goes up. Photos are served by the web app from client/public/cars;
// set SEED_IMAGE_BASE_URL to use another copy of the site (e.g. http://localhost:5173/cars).
import "dotenv/config"
import mongoose from "mongoose"
import { DEMO_DATA_VERSION, refreshDemoData } from "./demoData.js"

const run = async () => {
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not set")
    await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB || "Rentroo" })
    const result = await refreshDemoData()
    await mongoose.connection.collection("meta").updateOne({ _id: "demoDataVersion" }, { $set: { value: DEMO_DATA_VERSION } }, { upsert: true })
    console.log(`Seeded ${result.agencies} agencies and ${result.cars} cars (images from ${result.imageBase}); removed ${result.removedCars} old cars`)
}

run()
    .catch((error) => {
        console.error("Seed failed:", error.message)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
