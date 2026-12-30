// npm run practice: the API with a local MongoDB, sample data and two sample users.
// These values win over server/.env, so practice mode never touches your real database.
process.env.PRACTICE_LOGIN = "on"
process.env.CLERK_SECRET_KEY = ""
process.env.MONGO_URI = process.env.PRACTICE_MONGO_URI || "mongodb://127.0.0.1:27017"
process.env.MONGO_DB = "RentrooPractice"
process.env.CLIENT_URL = "http://localhost:5173"
process.env.SEED_IMAGE_BASE_URL = "http://localhost:5173/cars"
process.env.SMTP_USER = ""

await import("../server.js")
