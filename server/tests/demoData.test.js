import { after, before, test } from "node:test"
import assert from "node:assert/strict"
import mongoose from "mongoose"
import User from "../models/User.js"
import Agency from "../models/Agency.js"
import Car from "../models/Car.js"
import Booking from "../models/Booking.js"
import { DEMO_DATA_VERSION, ensureDemoData } from "../seed/demoData.js"

const base = { description: "Sample description for a car.", city: "Patna", address: "Somewhere, Patna", odometer: 1000, bodyType: "SUV", price: { rent: 1000 }, specs: { transmission: "Manual", seats: 5, fuelType: "Petrol" }, features: [] }
const oldPhoto = (name) => `https://res.cloudinary.com/demo/image/upload/v1/rentroo/cars/${name}.webp`

before(async () => {
    await mongoose.connect((process.env.MONGO_URI_TEST || "mongodb://127.0.0.1:27018/rentroo_test").replace(/rentroo_test$/, "rentroo_demo_test"))
    await mongoose.connection.dropDatabase()
})

after(async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
})

test("replaces old copied-photo cars and keeps real users' cars", async () => {
    // Data shaped like the first version of the seed script
    await User.create({ _id: "user_rentroo_demo_owner", username: "Old demo", email: "old@example.com", role: "agencyOwner" })
    const oldDemo = await Agency.create({ name: "Rentroo Motors", address: "x", contact: "1", email: "old@example.com", city: "Delhi", owner: "user_rentroo_demo_owner" })
    const oldCar = await Car.create({ ...base, agency: oldDemo._id.toString(), title: "Old Jeep", images: [oldPhoto("car-jeep-compass"), oldPhoto("yard-row")] })
    await Booking.create({ user: "user_real", car: oldCar._id.toString(), agency: oldDemo._id.toString(), pickUpDate: new Date(), dropOffDate: new Date(), totalPrice: 1000 })

    // A real user's agency: the old seed sometimes attached its cars to the first agency owner
    await User.create({ _id: "user_real", username: "Real owner", email: "real@example.com", role: "agencyOwner" })
    const real = await Agency.create({ name: "Real Agency", address: "x", contact: "1", email: "real@example.com", city: "Patna", owner: "user_real" })
    await Car.create({ ...base, agency: real._id.toString(), title: "Old Tiago on real agency", images: [oldPhoto("car-tata-tiago"), oldPhoto("tiago-turntable")] })
    const realCar = await Car.create({ ...base, agency: real._id.toString(), title: "Owner's own car", images: [oldPhoto("k2x9abcd")] })

    const result = await ensureDemoData()
    assert.equal(result.cars, 12)
    assert.equal(result.removedCars, 2)
    assert.equal(result.removedOldPhotoCars, 1)

    const cars = await Car.find()
    assert.equal(cars.length, 13)
    assert.ok(cars.every((c) => !c.images.some((u) => /rentroo\/cars\/(car-|yard-|tiago-turntable)/.test(u))))
    assert.ok(await Car.findById(realCar._id), "a real user's own car is kept")
    assert.ok(await Agency.findById(real._id), "a real user's agency is kept")
    assert.equal(await Agency.countDocuments(), 5)
    assert.equal(await Booking.countDocuments(), 0)
    assert.equal(await User.exists({ _id: "user_rentroo_demo_owner" }), null)
})

test("runs only once per version", async () => {
    const before = (await Car.find()).map((c) => c._id.toString()).sort()
    assert.equal(await ensureDemoData(), null)
    const afterIds = (await Car.find()).map((c) => c._id.toString()).sort()
    assert.deepEqual(afterIds, before)
    const meta = await mongoose.connection.collection("meta").findOne({ _id: "demoDataVersion" })
    assert.equal(meta.value, DEMO_DATA_VERSION)
})
