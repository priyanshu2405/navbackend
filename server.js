import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
// Routes
import authRoutes from "./src/routes/auth.routes.js";
//import connectDB from "./src/config/db.js";
import jobRoutes from "./src/routes/job.routes.js";
import proposalRoutes from "./src/routes/proposal.routes.js";
import messageRoutes from "./src/routes/message.routes.js";
import contractRoutes from "./src/routes/contract.routes.js";
import reviewRoutes from "./src/routes/review.routes.js";
import freelancerRoutes from "./src/routes/freelancer.routes.js";
import clientRoutes from "./src/routes/client.routes.js";
import notificationRoutes from "./src/routes/notification.routes.js";
import adminRoutes from "./src/routes/admin.routes.js";
import initializeCronJobs from "./src/config/cronJobs.js";
import taxonomyRoutes from "./src/routes/taxonomy.routes.js";
import supportRoutes from "./src/routes/support.routes.js";
import reportRoutes from "./src/routes/report.routes.js";
import mongoose from "mongoose";

let isconnected = false;

/* ---------- GLOBAL ERROR HANDLERS ---------- */
// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
    console.error("[Unhandled Rejection]:", reason);
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
    console.error("[Uncaught Exception]:", err.message);
});

const app = express();

const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, Postman, server-to-server)
        if (!origin) return callback(null, true);
        
        // Allow all Vercel preview/production domains
        if (origin.endsWith(".vercel.app") || origin.endsWith(".vercel.sh")) {
            return callback(null, true);
        }
        
        // Allow localhost
        if (origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1")) {
            return callback(null, true);
        }
        
        // Block other origins
        callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
};
/* ---------- MIDDLEWARES ---------- */
app.use(express.json());
app.use(cors(corsOptions));
app.use(helmet());
// Disabled for serverless - use Vercel Blob or external storage instead
// app.use("/uploads", express.static("uploads"));

/* ---------- ROUTES ---------- */
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/proposals", proposalRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/contracts", contractRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/freelancers", freelancerRoutes);
app.use("/api/freelancer", freelancerRoutes); // Alias for frontend compatibility
app.use("/api/clients", clientRoutes);
app.use("/api/client", clientRoutes); // Alias for frontend compatibility
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);

// Public Taxonomy (Skills & Categories)
app.use("/api/taxonomy", taxonomyRoutes);

// User Support Tickets
app.use("/api/support", supportRoutes);

// User Reporting
app.use("/api/reports", reportRoutes);



const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many requests from this IP, please try again later."
});

app.use("/api", limiter);

// Initialize Background Tasks
// Wrap in try-catch to prevent serverless crashes
try {
    initializeCronJobs();
} catch (cronError) {
    console.error("[Cron] Failed to initialize cron jobs:", cronError.message);
}


/* ---------- SERVER ---------- */
async function connectDB() {
    if (isconnected) return;
    
    const maxRetries = 3;
    const baseDelay = 1000; // 1 second
    let lastError = null;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            await mongoose.connect(process.env.MONGO_URI, {
                serverSelectionTimeoutMS: 30000,
                socketTimeoutMS: 45000,
                connectTimeoutMS: 30000,
                bufferTimeoutMS: 30000,
                maxPoolSize: 1,
                minPoolSize: 1,
            });
            isconnected = true;
            console.log('MongoDB Connected');
            return;
        } catch (err) {
            lastError = err;
            console.error(`[DB Connection Error] Attempt ${attempt}/${maxRetries}:`, err.message);
            if (attempt < maxRetries) {
                const delay = baseDelay * Math.pow(2, attempt - 1);
                console.log(`Retrying in ${delay}ms...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }
    
    console.error('[DB Connection Error] All retries failed:', lastError.message);
    // Do not exit process in serverless environment
}

// Connect on startup
connectDB();

app.use((req, res, next) => {
    const readyState = mongoose.connection.readyState;
    if (readyState === 0) {
        // disconnected, attempt to reconnect
        connectDB().catch(() => {}); // fire and forget
        return res.status(503).json({ message: "Database connecting..." });
    }
    // readyState 1 (connected) or 2 (connecting) are fine
    next();
})

//const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
    res.send("This is Lancing Backend")
})


app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Server is running",
        timestamp: new Date().toISOString()
    });
});

// Global error handler for debugging
app.use((err, req, res, next) => {
    console.error('[Express Error]:', err);
    res.status(500).json({ message: err.message || 'Internal Server Error' });
});

// app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
// });

export default app;
