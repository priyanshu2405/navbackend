import multer from "multer";
import path from "path";

const allowedTypes = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "application/pdf",
];

// Use memory storage for serverless compatibility
const storage = multer.memoryStorage();

export const proposalUpload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
  fileFilter: (req, file, cb) => {
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(
        new Error("Invalid file type. Only images or PDF allowed"),
        false
      );
    }
    cb(null, true);
  },
});
