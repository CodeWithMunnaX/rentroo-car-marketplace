// Resets the demo listings: removes the sample agencies (and their cars and bookings)
// and creates them again. Agencies registered by real users are left alone.
//
//   npm run seed
//
// Photos are served by the web app from client/public/cars, so the seed needs no
// Cloudinary account. Set SEED_IMAGE_BASE_URL to point at another copy of the site.
import "dotenv/config"
import mongoose from "mongoose"
import User from "../models/User.js"
import Agency from "../models/Agency.js"
import Car from "../models/Car.js"
import Booking from "../models/Booking.js"
import { sampleAgencies } from "./agencies.js"
import { sampleCars } from "./cars.js"

const IMAGE_BASE = (process.env.SEED_IMAGE_BASE_URL || "https://rentroo.codewithmunnax.com/cars").replace(/\/$/, "")

const seed = async () => {
    if (!process.env.MONGO_URI) throw new Error("MONGO_URI is not set")
    await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.MONGO_DB || "Rentroo" })

    // Old demo data from earlier versions of this script
    const legacyOwners = ["user_rentroo_demo_owner"]
    const ownerIds = [...Object.values(sampleAgencies).map((a) => a.owner._id), ...legacyOwners]
    const oldAgencies = await Agency.find({ owner: { $in: ownerIds } })
    const oldAgencyIds = oldAgencies.map((a) => a._id.toString())
    await Booking.deleteMany({ agency: { $in: oldAgencyIds } })
    await Car.deleteMany({ agency: { $in: oldAgencyIds } })
    await Agency.deleteMany({ _id: { $in: oldAgencyIds } })
    await User.deleteMany({ _id: { $in: ownerIds } })

    const agencyIds = {}
    for (const [key, { owner, agency }] of Object.entries(sampleAgencies)) {
        await User.create({ ...owner, role: "agencyOwner" })
        const created = await Agency.create({ ...agency, owner: owner._id })
        agencyIds[key] = created._id.toString()
    }

    for (const car of sampleCars) {
        await Car.create({
            ...car,
            agency: agencyIds[car.agency],
            country: "India",
            images: car.images.map((file) => `${IMAGE_BASE}/${file}`),
            isAvailable: true,
        })
    }

    console.log(`Seeded ${Object.keys(agencyIds).length} agencies and ${sampleCars.length} cars (images from ${IMAGE_BASE})`)
}

seed()
    .catch((error) => {
        console.error("Seed failed:", error.message)
        process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
