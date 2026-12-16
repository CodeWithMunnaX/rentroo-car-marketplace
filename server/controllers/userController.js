import { text } from "../utils/validate.js";

// PROFILE AND RECENT SEARCHES [GET "/api/user"]
export const getUserProfile = async (req, res) => {
    res.json({ success: true, role: req.user.role, recentSearchedCities: req.user.recentSearchedCities })
}

// REMEMBER A SEARCHED CITY, KEEP THE LAST 3 [POST "/api/user/store-recent-search"]
export const addRecentSearchCity = async (req, res) => {
    const city = text(req.body?.recentSearchedCities, "City", { max: 60 })
    const user = req.user
    const cities = user.recentSearchedCities.filter((c) => c.toLowerCase() !== city.toLowerCase())
    cities.push(city)
    user.recentSearchedCities = cities.slice(-3)
    await user.save()
    res.json({ success: true, message: "City saved", recentSearchedCities: user.recentSearchedCities })
}
