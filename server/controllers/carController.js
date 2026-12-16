import fs from "fs/promises";
import { v2 as cloudinary } from "cloudinary";
import Car from "../models/Car.js";
import { HttpError } from "../middleware/errors.js";
import { number, objectId, oneOf, text } from "../utils/validate.js";

export const BODY_TYPES = ["Hatchback", "Sedan", "SUV", "MUV", "Coupe", "Convertible", "Grand Tourer", "Pickup", "Van"]
export const TRANSMISSIONS = ["Manual", "Automatic", "CVT", "Dual-clutch"]
export const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"]

// Public data only: agency name/city/contact, never the owner's account details
const AGENCY_FIELDS = "name city contact email"

const parseFeatures = (value) => {
    let list = value
    if (typeof value === "string") {
        try {
            list = JSON.parse(value)
        } catch {
            throw new HttpError(400, "Features are invalid")
        }
    }
    if (!Array.isArray(list)) throw new HttpError(400, "Features are invalid")
    const clean = [...new Set(list.filter((f) => typeof f === "string").map((f) => f.trim()).filter(Boolean))]
    if (clean.length > 20 || clean.some((f) => f.length > 40)) throw new HttpError(400, "Too many or too long features")
    return clean
}

const removeTempFiles = (files = []) => Promise.allSettled(files.map((file) => fs.unlink(file.path)))

// CREATE A NEW CAR [POST "/api/cars"] (agency owner)
export const addNewCar = async (req, res) => {
    const files = req.files || []
    try {
        const body = req.body
        const priceRent = number(body.priceRent, "Daily rent", { min: 100, max: 200000, required: false })
        const priceSale = number(body.priceSale, "Sale price", { min: 10000, max: 100000000, required: false })
        if (priceRent === null && priceSale === null) {
            throw new HttpError(400, "Add a daily rent, a sale price, or both")
        }
        const car = {
            agency: req.agency._id,
            title: text(body.title, "Title", { min: 3, max: 80 }),
            description: text(body.description, "Description", { min: 20, max: 2000 }),
            city: text(body.city, "City", { max: 60 }),
            country: text(body.country, "Country", { max: 60, required: false }) || "India",
            address: text(body.address, "Address", { min: 5, max: 200 }),
            odometer: number(body.odometer, "Odometer", { max: 1000000 }),
            bodyType: oneOf(body.bodyType, "Body type", BODY_TYPES),
            price: { rent: priceRent, sale: priceSale },
            specs: {
                transmission: oneOf(body.transmission, "Transmission", TRANSMISSIONS),
                seats: number(body.seats, "Seats", { min: 2, max: 12 }),
                fuelType: oneOf(body.fuelType, "Fuel type", FUEL_TYPES),
            },
            features: parseFeatures(body.features ?? "[]"),
        }
        if (files.length === 0) throw new HttpError(400, "Add at least one photo of the car")

        const images = await Promise.all(files.map(async (file) => {
            const response = await cloudinary.uploader.upload(file.path, { folder: "rentroo/cars" })
            return response.secure_url
        }))
        const created = await Car.create({ ...car, images })
        res.status(201).json({ success: true, message: "Car added", id: created._id })
    } finally {
        await removeTempFiles(files)
    }
}

// ALL AVAILABLE CARS [GET "/api/cars"] (public)
export const getAllAvailableCars = async (req, res) => {
    const cars = await Car.find({ isAvailable: true })
        .sort({ createdAt: -1 })
        .populate("agency", AGENCY_FIELDS)
    res.json({ success: true, cars })
}

// ONE CAR [GET "/api/cars/:id"] (public, so shared links work)
export const getCarById = async (req, res) => {
    const id = objectId(req.params.id, "Car id")
    const car = await Car.findById(id).populate("agency", AGENCY_FIELDS)
    if (!car) throw new HttpError(404, "Car not found")
    res.json({ success: true, car })
}

// CARS OF THE SIGNED-IN AGENCY [GET "/api/cars/owner"]
export const getOwnerCars = async (req, res) => {
    const cars = await Car.find({ agency: req.agency._id }).sort({ createdAt: -1 }).populate("agency", AGENCY_FIELDS)
    res.json({ success: true, cars })
}

// SHOW / HIDE ONE OF YOUR OWN CARS [POST "/api/cars/toggle-availability"]
export const toggleCarAvailability = async (req, res) => {
    const carId = objectId(req.body?.carId, "Car id")
    const car = await Car.findOne({ _id: carId, agency: req.agency._id })
    if (!car) throw new HttpError(404, "Car not found in your agency")
    car.isAvailable = !car.isAvailable
    await car.save()
    res.json({ success: true, message: car.isAvailable ? "Car is visible to customers" : "Car is hidden", isAvailable: car.isAvailable })
}
