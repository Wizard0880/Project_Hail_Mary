import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// Verifies the user's JWT token
export const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            throw new ApiError(401, "Unauthorized request: No token provided");
        }

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decodedToken._id).select("-password");

        if (!user) {
            throw new ApiError(401, "Invalid Access Token: User no longer exists");
        }

        req.user = user;
        next();
    } catch (error) {
        // Distinguish between expired tokens and malformed tokens
        const message = error.name === "TokenExpiredError" ? "Token expired" : "Invalid access token";
        throw new ApiError(401, message);
    }
});

// Middleware to restrict access based on roles
export const restrictTo = (...roles) => {
    return (req, res, next) => {
        // req.user is set by the verifyJWT middleware
        if (!req.user || !roles.includes(req.user.role)) {
            throw new ApiError(403, `Role '${req.user?.role}' is not authorized to access this route`);
        }
        next();
    };
};