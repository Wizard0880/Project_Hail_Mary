import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

// 1. Global Security Middlewares
app.use(helmet()); // Secure HTTP headers
app.use(cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true
}));

// Rate limiting to prevent Brute Force/DDoS attacks
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: "Too many requests from this IP, please try again later"
});
app.use("/api", limiter);

// 2. Standard Express Middlewares
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser()); // Allows us to perform CRUD operations on user cookies

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// 3. Route Imports
import userRouter from "./routes/user.routes.js";
import appointmentRouter from "./routes/appointment.routes.js";

// 4. Route Declarations
app.use("/api/v1/users", userRouter);
app.use("/api/v1/appointments", appointmentRouter);

// Handle undefined routes
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`
    });
});

// 5. Global Error Handler Middleware
app.use(errorHandler);

export { app };