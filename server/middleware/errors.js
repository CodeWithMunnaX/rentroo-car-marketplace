import multer from "multer"

// Every error response has the same shape: { success: false, message }
export class HttpError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

export const notFound = (req, res) => {
    res.status(404).json({ success: false, message: "Not found" })
}

// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, req, res, next) => {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ success: false, message: err.message })
    }
    if (err instanceof multer.MulterError) {
        const message = err.code === "LIMIT_FILE_SIZE"
            ? "Each photo must be 5 MB or smaller"
            : err.code === "LIMIT_UNEXPECTED_FILE" ? "You can upload up to 4 photos" : err.message
        return res.status(400).json({ success: false, message })
    }
    if (err?.type === "entity.parse.failed") {
        return res.status(400).json({ success: false, message: "Invalid JSON body" })
    }
    if (err?.name === "CastError" || err?.name === "ValidationError") {
        return res.status(400).json({ success: false, message: "Invalid input" })
    }
    // Unknown errors: log the details, never send them to the browser
    console.error(err)
    res.status(500).json({ success: false, message: "Something went wrong. Please try again." })
}
