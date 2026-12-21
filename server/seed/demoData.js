import mongoose from "mongoose"
import User from "../models/User.js"
import Agency from "../models/Agency.js"
import Car from "../models/Car.js"
import Booking from "../models/Booking.js"
import { sampleAgencies } from "./agencies.js"
import { sampleCars } from "./cars.js"

// Bump this when the sample data changes; the server refreshes it on the next start.
export const DEMO_DATA_VERSION = 2

const DEFAULT_IMAGE_BASE = "https://rentroo.codewithmunnax.com/cars"

// Owners created by older versions of the seed script
const LEGACY_DEMO_OWNERS = ["user_rentroo_demo_owner"]

// Cars created by the first seed script, whose photos were copied from another company.
// They were uploaded to Cloudinary as rentroo/cars/<file name>.
const LEGACY_PHOTO = /res\.cloudinary\.com\/.+\/rentroo\/cars\/(car-[a-z0-9-]+|jeep-front|mg-hector|mg-parking|showroom-floor|tiago-turntable|yard-[a-z]+)\./

const removeCars = async (cars) => {
    const ids = cars.map((c) => c._id.toString())
    if (ids.length === 0) return { cars: 0, bookings: 0 }
    const bookings = await Booking.deleteMany({ car: { $in: ids } })
    await Car.deleteMany({ _id: { $in: ids } })
    return { cars: ids.length, bookings: bookings.deletedCount }
}

// Removes the sample agencies (with their cars and bookings) and any car that still uses
// the old copied photos, then creates the sample agencies and cars again.
// Agencies and cars added by real users are left alone.
export const refreshDemoData = async ({ imageBase = process.env.SEED_IMAGE_BASE_URL || DEFAULT_IMAGE_BASE } = {}) => {
    const base = imageBase.replace(/\/$/, "")
    const ownerIds = [...Object.values(sampleAgencies).map((a) => a.owner._id), ...LEGACY_DEMO_OWNERS]

    const demoAgencies = await Agency.find({ owner: { $in: ownerIds } })
    const demoAgencyIds = demoAgencies.map((a) => a._id.toString())
    const demoCars = await Car.find({ agency: { $in: demoAgencyIds } })
    const legacyPhotoCars = (await Car.find({ agency: { $nin: demoAgencyIds } })).filter((c) => c.images.some((url) => LEGACY_PHOTO.test(url)))

    const removed = await removeCars([...demoCars, ...legacyPhotoCars])
    await Booking.deleteMany({ agency: { $in: demoAgencyIds } })
    await Agency.deleteMany({ _id: { $in: demoAgencyIds } })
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
            images: car.images.map((file) => `${base}/${file}`),
            isAvailable: true,
        })
    }

    return {
        removedCars: removed.cars,
        removedOldPhotoCars: legacyPhotoCars.length,
        removedBookings: removed.bookings,
        agencies: Object.keys(agencyIds).length,
        cars: sampleCars.length,
        imageBase: base,
    }
}

// Tiny collection that remembers which version of the sample data is loaded
const Meta = mongoose.models.Meta || mongoose.model("Meta", new mongoose.Schema({ _id: String, value: Number }, { collection: "meta" }))

// Called on server start: refresh the sample data once per DEMO_DATA_VERSION.
// Set DEMO_DATA=off to never touch the database.
export const ensureDemoData = async () => {
    if (process.env.DEMO_DATA === "off") return null
    const current = await Meta.findById("demoDataVersion")
    if (current?.value >= DEMO_DATA_VERSION) return null
    const result = await refreshDemoData()
    await Meta.findByIdAndUpdate("demoDataVersion", { value: DEMO_DATA_VERSION }, { upsert: true })
    return result
}
