import multer from "multer";
import { HttpError } from "./errors.js";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"]

// Photos go to a temp file, then to Cloudinary; the temp file is removed after upload
export const upload = multer({
    storage: multer.diskStorage({}),
    limits: { fileSize: 5 * 1024 * 1024, files: 4 },
    fileFilter: (req, file, done) => {
        if (IMAGE_TYPES.includes(file.mimetype)) return done(null, true)
        done(new HttpError(400, "Photos must be JPG, PNG, WebP or AVIF"))
    },
})
