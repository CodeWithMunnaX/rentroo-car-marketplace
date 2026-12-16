import express from "express"
import { upload } from "../middleware/multer.js"
import { agencyOwner, authUser } from "../middleware/authMiddleware.js"
import { addNewCar, getAllAvailableCars, getCarById, getOwnerCars, toggleCarAvailability } from "../controllers/carController.js"

const carRouter = express.Router()

// Auth runs before multer so anonymous users can't push files to the server
carRouter.post('/', authUser, agencyOwner, upload.array("images", 4), addNewCar)
carRouter.get('/', getAllAvailableCars)
carRouter.get('/owner', authUser, agencyOwner, getOwnerCars)
carRouter.post('/toggle-availability', authUser, agencyOwner, toggleCarAvailability)
carRouter.get('/:id', getCarById)

export default carRouter
