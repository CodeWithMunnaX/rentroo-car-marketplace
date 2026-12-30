# Rentroo: car rental marketplace

Rentroo is a marketplace where local rental agencies list self-drive cars for rent and used cars for sale. Drivers search by city, check whether a car is free for their dates, see the full price before booking, and pay online with Razorpay or pay the agency at pick-up. Agencies get a dashboard to add cars, confirm or decline bookings, and track online payments.

**Live demo:** https://rentroo.codewithmunnax.com
Cars and agencies on the demo are sample data. Razorpay runs in **test mode**, so no real money moves (use Razorpay's test card or the UPI ID `success@razorpay`).

![Home page](docs/screenshots/home.webp)

## Features

**Drivers**
- Search by city, filter by car type, fuel and daily price, switch between Rent and Buy
- Car page with photo gallery, specs, features and the agency's phone and email
- Availability check against every active booking for that car, with the total price calculated on the server
- Book with a Clerk account (Google or email), pay with Razorpay, or pay at pick-up
- My Bookings: status (pending, confirmed, cancelled), payment state, cancel unpaid bookings

**Agencies**
- Register an agency, then add cars with up to 4 photos (Cloudinary), daily rent and/or sale price
- Dashboard with bookings, customers, pending count and online revenue
- Confirm or decline bookings; hide a car from search while it's out or in service

| Search and filters | Car page |
| --- | --- |
| ![Listing with filters](docs/screenshots/listing.webp) | ![Car page](docs/screenshots/car.webp) |

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite 7, Tailwind CSS 4, React Router 7, Clerk React |
| Backend | Node.js 22, Express 5, MongoDB + Mongoose, Clerk Express, Svix (webhooks) |
| Payments | Razorpay Orders API + HMAC signature verification |
| Images | Cloudinary (multer temp files, deleted after upload) |
| Hosting | Vercel (web), Render free plan (API), MongoDB Atlas free tier |
| Quality | node:test + supertest API tests, ESLint, GitHub Actions CI, Dependabot |

## How the important parts work

- **No double bookings.** A booking is refused with `409` if any booking for the same car that isn't cancelled overlaps the requested dates. Check and save run one request at a time per car (`utils/oneAtATime.js`), so two people who press "Book" in the same moment can't both get it. Cancelled bookings free the dates.
- **Server-side prices.** The browser sends only the car and dates. The server reads the daily rent from the database and multiplies by the number of days (1 to 90).
- **Payments.** The server creates a Razorpay order for the booking's amount and stores the order ID. On return, it checks the HMAC signature with a timing-safe compare and that the signed order is the one stored on that booking. Bookings whose browser closed before verifying are reconciled the next time My Bookings or the dashboard loads.
- **Ownership checks.** Agency routes load the signed-in user's agency and only ever touch that agency's cars and bookings. Customers can only see and cancel their own bookings.
- **Uploads.** Sign-in and agency checks run before multer, so anonymous requests never write files. Only JPG, PNG, WebP and AVIF up to 5 MB, max 4 per car.
- **Hardening.** Helmet headers, CORS allow-list (`CLIENT_URL`), rate limits (stricter on the contact form), JSON body limit, consistent `{ success, message }` errors with real HTTP status codes, internal errors never sent to the browser, Clerk webhook verified on the raw body.

## API

| Method | Route | Who | What |
| --- | --- | --- | --- |
| GET | `/api/cars` | anyone | Cars visible in search |
| GET | `/api/cars/:id` | anyone | One car |
| POST | `/api/cars` | agency owner | Add a car (multipart, photos) |
| GET | `/api/cars/owner` | agency owner | Your cars |
| POST | `/api/cars/toggle-availability` | agency owner | Show or hide one of your cars |
| POST | `/api/bookings/check-availability` | anyone | Is the car free, and the total |
| POST | `/api/bookings/book` | signed in | Create a booking |
| GET | `/api/bookings/user` | signed in | Your bookings |
| POST | `/api/bookings/:id/cancel` | signed in | Cancel your unpaid booking |
| GET | `/api/bookings/agency` | agency owner | Dashboard data |
| POST | `/api/bookings/:id/status` | agency owner | Confirm or decline |
| POST | `/api/bookings/razorpay/order` | signed in | Start a payment |
| POST | `/api/bookings/razorpay/verify` | signed in | Verify a payment |
| POST | `/api/agencies` | signed in | Register your agency |
| GET / POST | `/api/user`, `/api/user/store-recent-search` | signed in | Role and last 3 searched cities |
| POST | `/api/contact` | anyone | Contact form |
| POST | `/api/clerk` | Clerk | User sync webhook |

## Try it in five minutes (no accounts, no keys)

You need Node.js 20+ and a MongoDB on this computer (port 27017).

```bash
# terminal 1
cd server
npm install
npm run practice            # http://localhost:4000

# terminal 2
cd client
npm install
npm run practice            # http://localhost:5173
```

Press **Login** and choose a sample user: *Asha Practice* (customer with five bookings) or *Patliputra Self Drive* (agency with a dashboard). Sample agencies, cars and bookings are added at the first start, in a separate database called `RentrooPractice`.

Practice mode replaces the Clerk sign-in only on your own computer. It is off when `NODE_ENV=production`, on Render, or when a Clerk key is set, and it is never part of `npm run build`. Photo upload and online payment still need their own keys.

## Run it locally with real sign-in

You need Node.js 20+, a MongoDB (local Docker is fine) and a free Clerk application. Cloudinary and Razorpay test keys are needed only for adding cars and paying online.

```bash
# API
cd server
cp .env.example .env        # fill in MONGO_URI and the Clerk keys
npm install
npm run seed                # 4 sample agencies, 12 cars (set SEED_IMAGE_BASE_URL=http://localhost:5173/cars for local photos)
                            # the server also refreshes them on start when DEMO_DATA_VERSION goes up (DEMO_DATA=off to skip)
npm run server              # http://localhost:4000

# Web
cd ../client
cp .env.example .env.local  # VITE_BACKEND_URL and VITE_CLERK_PUBLISHABLE_KEY
npm install
npm run dev                 # http://localhost:5173
```

### Tests

```bash
docker run -d -p 27018:27017 --name rentroo-mongo mongo:7
cd server && npm test       # uses mongodb://127.0.0.1:27018/rentroo_test by default
```

The tests replace Clerk with a header-based fake sign-in, so they run without any external service.

## Project structure

```
client/                 React app (Vite)
  src/pages/            Home, Listing, CarDetails, MyBookings, owner/ dashboard pages
  src/components/       Header, Hero, Item (car card), DateRangePicker, ...
  public/cars/          Car photos used by the seed script (+ CREDITS.md)
server/
  app.js                Express app factory (used by server.js and the tests)
  controllers/          cars, bookings, agencies, users, Clerk webhook
  middleware/           auth + agency owner checks, uploads, error handler
  utils/validate.js     Input validation helpers
  tests/api.test.js     API tests
  seed/                 Sample agencies and cars
render.yaml             Render blueprint for the API
```

## Photo credits

All photos are from Wikimedia Commons under free licences (CC BY, CC BY-SA, CC0, public domain). Authors and licences are listed in [client/public/cars/CREDITS.md](client/public/cars/CREDITS.md) and on the site at `/credits`.
