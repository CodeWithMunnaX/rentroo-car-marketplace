// Text for the help, policy and agency pages.
// Everything here describes what the app actually does today.

// ---------- Agencies ----------
export const partnerBenefits = [
  { title: "Free to list", text: "No setup fee and no listing fee. Register your agency and add cars with up to 4 photos each." },
  { title: "No double bookings", text: "Every booking is checked against your car's calendar, so the same car can't be booked twice for the same days." },
  { title: "You stay in control", text: "Confirm or decline each booking, and hide a car from the site whenever it's in service or already out." },
  { title: "See your earnings", text: "The dashboard shows every booking, what's waiting for you, and the total paid online." },
];

export const partnerSteps = [
  "Sign in and click \u201cList your cars\u201d in the header",
  "Fill in your agency name, phone, email, address and city",
  "Add your cars with photos, daily rent and/or sale price, and features",
  "Confirm bookings from your dashboard and hand over the keys",
];

// ---------- Help Center ----------
export const faqs = [
  { category: "Booking", q: "How do I book a car?", a: "Open a car from the Rent a car page, choose pick-up and drop-off dates, tap Check availability and then Book now. The booking appears in My Bookings." },
  { category: "Booking", q: "Do I need an account to book?", a: "You can browse without one. To book, sign in with Google or email so your bookings and payments are saved to your account." },
  { category: "Booking", q: "How is the price calculated?", a: "Daily rent × number of days between pick-up and drop-off (at least one day). The server calculates it, and you see the exact total before you book." },
  { category: "Booking", q: "When is my booking confirmed?", a: "New bookings start as Pending. The agency confirms or declines them from their dashboard. A booking paid online is confirmed straight away." },
  { category: "Payments", q: "How can I pay?", a: "Online through Razorpay (UPI, cards, net banking, wallets) from My Bookings, or directly to the agency at pick-up." },
  { category: "Payments", q: "My payment went through but the booking says Unpaid", a: "Open My Bookings again. We re-check unpaid bookings with Razorpay each time the page loads and mark them paid if the payment was captured." },
  { category: "Payments", q: "Is my card information safe?", a: "Card and UPI details are entered in Razorpay's own checkout window. They never reach Rentroo's servers." },
  { category: "Cancellation", q: "How do I cancel?", a: "Unpaid bookings: tap Cancel in My Bookings. Paid bookings: call or email the agency (their details are on the car page and in My Bookings); they can cancel it and arrange your refund." },
  { category: "Documents", q: "What do I need at pick-up?", a: "Your original driving licence and a government photo ID (Aadhaar, passport or voter ID). Some agencies ask for a refundable security deposit; check with them first." },
  { category: "Agencies", q: "How do I list my cars?", a: "Sign in, click List your cars in the header, register your agency, then add cars from your dashboard." },
  { category: "Agencies", q: "Can I stop taking bookings for a car?", a: "Yes. In your dashboard under Listed cars, switch the car off. It disappears from search until you switch it back on." },
];

// ---------- Long-form policy pages ----------
export const infoPages = {
  safety: {
    eyebrow: "Support",
    title: "Driving safely",
    intro: "Agencies on Rentroo are independent businesses that own and maintain their cars. These checks help every trip go smoothly.",
    sections: [
      { heading: "At pick-up", list: ["Walk around the car and photograph any scratches or dents with the agency present", "Check tyres, lights, wipers, brakes and seatbelts", "Make sure the RC, insurance and PUC papers are in the car", "Note the fuel level and odometer reading"] },
      { heading: "On the road", list: ["Everyone wears a seatbelt, front and back", "Never drink and drive; it is illegal and voids insurance", "Take a break every two hours on long drives", "Use a child seat for young children"] },
      { heading: "If something goes wrong", text: "Call 112 for police, fire or ambulance. For a breakdown or accident, call the agency first; their number is on the car page and in My Bookings." },
    ],
  },
  cancellation: {
    eyebrow: "Support",
    title: "Cancellations",
    intro: "How cancelling works today, for unpaid and paid bookings.",
    sections: [
      { heading: "Unpaid bookings", text: "Cancel any time from My Bookings with the Cancel button. The dates open up for other customers straight away. Nothing is charged." },
      { heading: "Paid bookings", text: "Contact the agency by phone or email. The agency cancels the booking from their dashboard and arranges the refund to your original payment method according to their own policy." },
      { heading: "Declined by the agency", text: "If an agency can't honour a booking, they decline it and it shows as Cancelled in My Bookings. If you had paid online, the agency refunds you." },
    ],
  },
  accessibility: {
    eyebrow: "Support",
    title: "Accessibility",
    intro: "We want Rentroo to be usable by everyone.",
    sections: [
      { heading: "What works today", list: ["Search, filters, the calendar and booking can be used with a keyboard", "Form fields and icon buttons have text labels", "Layouts adapt to phones and to browser zoom"] },
      { heading: "Accessible cars", text: "Need an automatic, extra space, or other adjustments? Ask the agency directly before booking; their contact details are on every car page." },
      { heading: "Tell us", text: "Found something hard to use? Send a message through the Contact page." },
    ],
  },
  privacy: {
    eyebrow: "Legal",
    title: "Privacy",
    intro: "What Rentroo stores about you and why.",
    sections: [
      { heading: "What we store", list: ["Your name, email and profile photo from your sign-in (handled by Clerk)", "Your bookings: car, dates, price and status", "Your last three searched cities, to suggest them again", "Razorpay order and payment IDs (never card or UPI details)"] },
      { heading: "Who sees it", text: "The agency you book with sees your name, email and booking details so they can serve you. Service providers that run the app (Clerk for sign-in, Razorpay for payments, Cloudinary for car photos, MongoDB Atlas for the database) process data for us. We don't sell data." },
      { heading: "Your choices", text: "You can delete your account from the account menu; your profile is then removed from our database. For anything else, use the Contact page." },
    ],
  },
  terms: {
    eyebrow: "Legal",
    title: "Terms of use",
    intro: "The short version of how Rentroo works.",
    sections: [
      { heading: "Our role", text: "Rentroo is a marketplace. Agencies list their own cars and set their own prices. The rental agreement for each booking is between you and the agency." },
      { heading: "Renting", list: ["Drivers need a valid driving licence; agencies may set a minimum age", "Return the car on time and in the condition you received it", "Fines, tolls and parking during your rental are your responsibility"] },
      { heading: "Listing", list: ["List only cars you are allowed to rent or sell, with valid papers and insurance", "Keep prices, photos and availability accurate", "Honour bookings you confirm"] },
    ],
  },
};
