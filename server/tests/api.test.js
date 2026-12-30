import { after, before, beforeEach, describe, test } from "node:test"
import assert from "node:assert/strict"
import crypto from "node:crypto"
import mongoose from "mongoose"
import request from "supertest"
import { createApp } from "../app.js"
import User from "../models/User.js"
import Agency from "../models/Agency.js"
import Car from "../models/Car.js"
import Booking from "../models/Booking.js"
import Message from "../models/Message.js"
import { ensurePracticeData, isPractice, practiceAuth } from "../practice/practice.js"
import { refreshDemoData } from "../seed/demoData.js"

// Fake sign-in: the x-test-user header plays the role of a Clerk session
const testAuth = (req, res, next) => {
    const userId = req.get("x-test-user") || null
    req.auth = () => ({ userId })
    next()
}
const app = createApp({ auth: testAuth })
const as = (userId) => ({ "x-test-user": userId })

const day = (offset) => {
    const d = new Date()
    d.setUTCHours(0, 0, 0, 0)
    d.setUTCDate(d.getUTCDate() + offset)
    return d.toISOString().slice(0, 10)
}

let agency, otherAgency, car, saleOnlyCar, hiddenCar

before(async () => {
    await mongoose.connect(process.env.MONGO_URI_TEST || "mongodb://127.0.0.1:27018/rentroo_test")
    await mongoose.connection.dropDatabase()
    await Promise.all([User.syncIndexes(), Agency.syncIndexes(), Car.syncIndexes(), Booking.syncIndexes()])
})

after(async () => {
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
})

beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Agency.deleteMany({}), Car.deleteMany({}), Booking.deleteMany({})])
    await User.create([
        { _id: "user_owner", username: "Owner", email: "owner@example.com", role: "agencyOwner" },
        { _id: "user_other_owner", username: "Other owner", email: "other@example.com", role: "agencyOwner" },
        { _id: "user_customer", username: "Customer", email: "customer@example.com" },
        { _id: "user_second", username: "Second", email: "second@example.com" },
    ])
    agency = await Agency.create({ name: "Patna Wheels", email: "desk@patnawheels.in", address: "Boring Road", contact: "+91 90000 00001", city: "Patna", owner: "user_owner" })
    otherAgency = await Agency.create({ name: "Gaya Cars", email: "desk@gayacars.in", address: "Station Road", contact: "+91 90000 00002", city: "Gaya", owner: "user_other_owner" })
    const base = { description: "Clean, serviced car with insurance and RC.", city: "Patna", address: "Boring Road, Patna", odometer: 20000, bodyType: "Hatchback", specs: { transmission: "Manual", seats: 5, fuelType: "Petrol" }, features: ["AC"], images: ["https://example.com/a.webp"] }
    car = await Car.create({ ...base, agency: agency._id.toString(), title: "Tata Tiago", price: { rent: 1500, sale: null } })
    saleOnlyCar = await Car.create({ ...base, agency: agency._id.toString(), title: "Audi A7", price: { rent: null, sale: 5000000 } })
    hiddenCar = await Car.create({ ...base, agency: otherAgency._id.toString(), title: "Hidden car", price: { rent: 1000 }, isAvailable: false })
})

describe("health and basics", () => {
    test("health check answers", async () => {
        const res = await request(app).get("/")
        assert.equal(res.status, 200)
        assert.equal(res.body.success, true)
    })

    test("unknown route is a JSON 404", async () => {
        const res = await request(app).get("/api/nope")
        assert.equal(res.status, 404)
        assert.equal(res.body.success, false)
    })

    test("security headers are set", async () => {
        const res = await request(app).get("/")
        assert.equal(res.headers["x-content-type-options"], "nosniff")
    })

    test("CORS only allows the configured site", async () => {
        const ok = await request(app).get("/api/cars").set("Origin", "http://localhost:5173")
        assert.equal(ok.headers["access-control-allow-origin"], "http://localhost:5173")
        const blocked = await request(app).get("/api/cars").set("Origin", "https://evil.example")
        assert.equal(blocked.headers["access-control-allow-origin"], undefined)
    })
})

describe("cars", () => {
    test("public list shows only visible cars and no owner account data", async () => {
        const res = await request(app).get("/api/cars")
        assert.equal(res.status, 200)
        const titles = res.body.cars.map((c) => c.title).sort()
        assert.deepEqual(titles, ["Audi A7", "Tata Tiago"])
        assert.equal(res.body.cars[0].agency.owner, undefined)
    })

    test("one car by id, 404 and 400 for bad ids", async () => {
        assert.equal((await request(app).get(`/api/cars/${car._id}`)).body.car.title, "Tata Tiago")
        assert.equal((await request(app).get(`/api/cars/${new mongoose.Types.ObjectId()}`)).status, 404)
        assert.equal((await request(app).get("/api/cars/not-an-id")).status, 400)
    })

    test("owner cars need sign-in and an agency", async () => {
        assert.equal((await request(app).get("/api/cars/owner")).status, 401)
        assert.equal((await request(app).get("/api/cars/owner").set(as("user_customer"))).status, 403)
        const res = await request(app).get("/api/cars/owner").set(as("user_owner"))
        assert.equal(res.status, 200)
        assert.equal(res.body.cars.length, 2)
    })

    test("an owner can hide their own car but not another agency's car", async () => {
        const mine = await request(app).post("/api/cars/toggle-availability").set(as("user_owner")).send({ carId: car._id.toString() })
        assert.equal(mine.status, 200)
        assert.equal(mine.body.isAvailable, false)
        const theirs = await request(app).post("/api/cars/toggle-availability").set(as("user_owner")).send({ carId: hiddenCar._id.toString() })
        assert.equal(theirs.status, 404)
        assert.equal((await Car.findById(hiddenCar._id)).isAvailable, false)
        const customer = await request(app).post("/api/cars/toggle-availability").set(as("user_customer")).send({ carId: car._id.toString() })
        assert.equal(customer.status, 403)
    })

    test("adding a car is blocked before any upload for signed-out users and customers", async () => {
        assert.equal((await request(app).post("/api/cars").field("title", "x")).status, 401)
        assert.equal((await request(app).post("/api/cars").set(as("user_customer")).field("title", "x")).status, 403)
    })

    test("adding a car validates fields and needs a photo", async () => {
        const bad = await request(app).post("/api/cars").set(as("user_owner"))
            .field("title", "Kia Seltos").field("description", "too short")
        assert.equal(bad.status, 400)
        const noPhoto = await request(app).post("/api/cars").set(as("user_owner"))
            .field("title", "Kia Seltos").field("description", "A well kept compact SUV, single owner.")
            .field("city", "Patna").field("address", "Bailey Road").field("odometer", "15000")
            .field("bodyType", "SUV").field("priceRent", "2500").field("transmission", "Automatic")
            .field("seats", "5").field("fuelType", "Diesel").field("features", JSON.stringify(["Sunroof"]))
        assert.equal(noPhoto.status, 400)
        assert.match(noPhoto.body.message, /photo/)
    })

    test("non-image uploads are rejected", async () => {
        const res = await request(app).post("/api/cars").set(as("user_owner"))
            .attach("images", Buffer.from("hello"), { filename: "notes.txt", contentType: "text/plain" })
        assert.equal(res.status, 400)
        assert.match(res.body.message, /JPG/)
    })
})

describe("agencies", () => {
    test("register validates input and only once per user", async () => {
        const bad = await request(app).post("/api/agencies").set(as("user_customer")).send({ name: "AB", email: "nope", address: "x", contact: "1", city: "" })
        assert.equal(bad.status, 400)
        const body = { name: "Bihar Self Drive", email: "hello@biharselfdrive.in", address: "Fraser Road, Patna", contact: "+91 91234 56789", city: "Patna" }
        const ok = await request(app).post("/api/agencies").set(as("user_customer")).send(body)
        assert.equal(ok.status, 201)
        assert.equal((await User.findById("user_customer")).role, "agencyOwner")
        const again = await request(app).post("/api/agencies").set(as("user_customer")).send(body)
        assert.equal(again.status, 409)
    })

    test("signed-out users can't register", async () => {
        assert.equal((await request(app).post("/api/agencies").send({})).status, 401)
    })
})

describe("bookings", () => {
    const book = (userId, body) => request(app).post("/api/bookings/book").set(as(userId)).send(body)

    test("availability check validates dates and returns the price", async () => {
        const res = await request(app).post("/api/bookings/check-availability").send({ car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(5) })
        assert.equal(res.status, 200)
        assert.equal(res.body.isAvailable, true)
        assert.equal(res.body.days, 3)
        assert.equal(res.body.totalPrice, 4500)
        const past = await request(app).post("/api/bookings/check-availability").send({ car: car._id.toString(), pickUpDate: day(-5), dropOffDate: day(-3) })
        assert.equal(past.status, 400)
        const reversed = await request(app).post("/api/bookings/check-availability").send({ car: car._id.toString(), pickUpDate: day(5), dropOffDate: day(2) })
        assert.equal(reversed.status, 400)
    })

    test("booking needs sign-in", async () => {
        const res = await request(app).post("/api/bookings/book").send({ car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(4) })
        assert.equal(res.status, 401)
    })

    test("price comes from the server and overlapping dates are refused", async () => {
        const first = await book("user_customer", { car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(4), totalPrice: 1 })
        assert.equal(first.status, 201)
        assert.equal(first.body.totalPrice, 3000)
        const clash = await book("user_second", { car: car._id.toString(), pickUpDate: day(3), dropOffDate: day(6) })
        assert.equal(clash.status, 409)
        const after = await book("user_second", { car: car._id.toString(), pickUpDate: day(5), dropOffDate: day(6) })
        assert.equal(after.status, 201)
    })

    test("of 8 bookings sent in the same moment only one is saved", async () => {
        const all = await Promise.all(Array.from({ length: 8 }, () => book("user_customer", { car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(4) })))
        assert.deepEqual(all.map((r) => r.status).sort(), [201, 409, 409, 409, 409, 409, 409, 409])
        assert.equal(await Booking.countDocuments(), 1)
    })

    test("cancelled bookings free the dates again", async () => {
        const first = await book("user_customer", { car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(4) })
        const cancel = await request(app).post(`/api/bookings/${first.body.id}/cancel`).set(as("user_customer"))
        assert.equal(cancel.status, 200)
        const again = await book("user_second", { car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(4) })
        assert.equal(again.status, 201)
    })

    test("hidden, sale-only and own-agency cars can't be booked", async () => {
        assert.equal((await book("user_customer", { car: hiddenCar._id.toString(), pickUpDate: day(2), dropOffDate: day(3) })).status, 404)
        assert.equal((await book("user_customer", { car: saleOnlyCar._id.toString(), pickUpDate: day(2), dropOffDate: day(3) })).status, 400)
        assert.equal((await book("user_owner", { car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(3) })).status, 400)
    })

    test("users see only their own bookings and can't cancel someone else's", async () => {
        const mine = await book("user_customer", { car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(3) })
        const list = await request(app).get("/api/bookings/user").set(as("user_second"))
        assert.equal(list.body.bookings.length, 0)
        const steal = await request(app).post(`/api/bookings/${mine.body.id}/cancel`).set(as("user_second"))
        assert.equal(steal.status, 404)
        const own = await request(app).get("/api/bookings/user").set(as("user_customer"))
        assert.equal(own.body.bookings.length, 1)
        assert.equal(own.body.bookings[0].car.title, "Tata Tiago")
    })

    test("paid bookings can't be cancelled by the customer", async () => {
        const mine = await book("user_customer", { car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(3) })
        await Booking.findByIdAndUpdate(mine.body.id, { isPaid: true, status: "confirmed" })
        const res = await request(app).post(`/api/bookings/${mine.body.id}/cancel`).set(as("user_customer"))
        assert.equal(res.status, 400)
    })

    test("agency dashboard shows only its bookings, and only it can confirm them", async () => {
        const b = await book("user_customer", { car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(3) })
        const dash = await request(app).get("/api/bookings/agency").set(as("user_owner"))
        assert.equal(dash.status, 200)
        assert.equal(dash.body.dashboardData.totalBookings, 1)
        assert.equal(dash.body.dashboardData.pendingBookings, 1)
        assert.equal(dash.body.dashboardData.bookings[0].user.email, "customer@example.com")
        const other = await request(app).get("/api/bookings/agency").set(as("user_other_owner"))
        assert.equal(other.body.dashboardData.totalBookings, 0)
        const wrong = await request(app).post(`/api/bookings/${b.body.id}/status`).set(as("user_other_owner")).send({ status: "confirmed" })
        assert.equal(wrong.status, 404)
        const ok = await request(app).post(`/api/bookings/${b.body.id}/status`).set(as("user_owner")).send({ status: "confirmed" })
        assert.equal(ok.status, 200)
        assert.equal((await Booking.findById(b.body.id)).status, "confirmed")
    })

    test("payment verify rejects a forged signature", async () => {
        process.env.RAZORPAY_KEY_SECRET = "test_secret_for_tests_only"
        const b = await book("user_customer", { car: car._id.toString(), pickUpDate: day(2), dropOffDate: day(3) })
        await Booking.findByIdAndUpdate(b.body.id, { razorpayOrderId: "order_test_1" })
        const forged = await request(app).post("/api/bookings/razorpay/verify").set(as("user_customer"))
            .send({ bookingId: b.body.id, razorpay_order_id: "order_test_1", razorpay_payment_id: "pay_1", razorpay_signature: "0".repeat(64) })
        assert.equal(forged.status, 400)
        assert.equal((await Booking.findById(b.body.id)).isPaid, false)

        const signature = crypto.createHmac("sha256", "test_secret_for_tests_only").update("order_test_1|pay_1").digest("hex")
        const wrongOrder = await request(app).post("/api/bookings/razorpay/verify").set(as("user_customer"))
            .send({ bookingId: b.body.id, razorpay_order_id: "order_other", razorpay_payment_id: "pay_1", razorpay_signature: crypto.createHmac("sha256", "test_secret_for_tests_only").update("order_other|pay_1").digest("hex") })
        assert.equal(wrongOrder.status, 404)
        const valid = await request(app).post("/api/bookings/razorpay/verify").set(as("user_customer"))
            .send({ bookingId: b.body.id, razorpay_order_id: "order_test_1", razorpay_payment_id: "pay_1", razorpay_signature: signature })
        assert.equal(valid.status, 200)
        const paid = await Booking.findById(b.body.id)
        assert.equal(paid.isPaid, true)
        assert.equal(paid.status, "confirmed")
        delete process.env.RAZORPAY_KEY_SECRET
    })
})

describe("users and webhooks", () => {
    test("recent searches keep the last 3 unique cities", async () => {
        for (const city of ["Patna", "Gaya", "patna", "Delhi", "Ranchi"]) {
            await request(app).post("/api/user/store-recent-search").set(as("user_customer")).send({ recentSearchedCities: city })
        }
        const res = await request(app).get("/api/user").set(as("user_customer"))
        assert.deepEqual(res.body.recentSearchedCities, ["patna", "Delhi", "Ranchi"])
    })

    test("Clerk webhook rejects unsigned requests", async () => {
        process.env.CLERK_WEBHOOK_SECRET = "whsec_" + Buffer.from("test-secret-test-secret-123456").toString("base64")
        const res = await request(app).post("/api/clerk").set("Content-Type", "application/json")
            .send(JSON.stringify({ type: "user.deleted", data: { id: "user_customer" } }))
        assert.equal(res.status, 400)
        assert.ok(await User.findById("user_customer"))
    })
})

describe("contact form", () => {
    test("stores a valid message and rejects bad input", async () => {
        const bad = await request(app).post("/api/contact").send({ name: "A", email: "x", topic: "Spam", message: "hi" })
        assert.equal(bad.status, 400)
        const ok = await request(app).post("/api/contact").send({ name: "Neha", email: "neha@example.com", topic: "Booking help", message: "Can I pick the car up at 7 am?" })
        assert.equal(ok.status, 201)
        assert.equal(await Message.countDocuments(), 1)
    })
})

describe("practice mode", () => {
    test("is off in production, on Render, and when a Clerk key is set", () => {
        assert.equal(isPractice({ PRACTICE_LOGIN: "on" }), true)
        assert.equal(isPractice({}), false)
        assert.equal(isPractice({ PRACTICE_LOGIN: "on", NODE_ENV: "production" }), false)
        assert.equal(isPractice({ PRACTICE_LOGIN: "on", RENDER: "true" }), false)
        assert.equal(isPractice({ PRACTICE_LOGIN: "on", CLERK_SECRET_KEY: "sk_test_x" }), false)
    })

    test("only the sample users can sign in, and the sample bookings are added once", async () => {
        await refreshDemoData({ imageBase: "http://localhost:5173/cars" })
        assert.equal(await ensurePracticeData(), 5)
        assert.equal(await ensurePracticeData(), 0)
        const practiceApp = createApp({ auth: practiceAuth })
        const get = (path, id) => request(practiceApp).get(path).set("Authorization", `Bearer practice:${id}`)
        assert.equal((await get("/api/bookings/user", "user_practice_customer")).body.bookings.length, 5)
        assert.equal((await get("/api/bookings/agency", "user_demo_patna")).body.dashboardData.totalBookings, 4)
        assert.equal((await get("/api/bookings/user", "user_owner")).status, 401)
    })
})
