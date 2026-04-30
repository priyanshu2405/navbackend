import multer from "multer";
import path from "path";

// allowed file types
const allowedTypes = [
    "image/png",
    "image/jpeg",
    "image/jpg",
];

// Use memory storage for serverless compatibility
const storage = multer.memoryStorage();

export const profilePicUpload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
    fileFilter: (req, file, cb) => {
        if (!allowedTypes.includes(file.mimetype)) {
            return cb(
                new Error("Only JPG or PNG images are allowed"),
                false
            );
        }
        cb(null, true);
    },
});
