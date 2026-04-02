import mongoose from "mongoose";
import { ApiError } from "../utils/ApiError.js";
import { logger } from "../config/logger.js";

export const errorHandler = (err, req, res, next) => {
    let error = err;

    // If the error is NOT an instance of our custom ApiError, we convert it.
    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode || error instanceof mongoose.Error ? 400 : 500;
        
        // Handle specific Mongoose Errors gracefully
        let message = error.message || "Something went wrong";
        if (error.name === "CastError") message = `Resource not found. Invalid: ${error.path}`;
        if (error.code === 11000) message = `Duplicate field value entered: ${Object.keys(error.keyValue)[0]}`;
        if (error.name === "ValidationError") message = Object.values(error.errors).map(val => val.message).join(", ");

        error = new ApiError(statusCode, message, error?.errors || [], err.stack);
    }

    // Log the error securely (avoids crashing the app, but keeps a record)
    if (error.statusCode >= 500) {
        logger.error(`${error.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
    }

    // Send standardized response
    const response = {
        ...error,
        message: error.message,
        // Only include stack trace if we are in development mode
        ...(process.env.NODE_ENV === "development" ? { stack: error.stack } : {}),
    };

    return res.status(error.statusCode).json(response);
};