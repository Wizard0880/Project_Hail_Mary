import { User } from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

export const getUserProfile = asyncHandler(async (req, res) => {
    // req.user is already populated by the authMiddleware
    return res.status(200).json(
        new ApiResponse(200, req.user, "User profile fetched successfully")
    );
});

export const toggleKabadiwalaAvailability = asyncHandler(async (req, res) => {
    if (req.user.role !== 'KABADIWALA') {
        throw new ApiError(403, "Only Kabadiwalas can toggle availability");
    }

    const user = await User.findById(req.user._id);
    
    // Toggle the status
    user.status = user.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    await user.save({ validateBeforeSave: false });

    return res.status(200).json(
        new ApiResponse(200, { status: user.status }, `Availability changed to ${user.status}`)
    );
});

// Admin Only function to fetch all users
export const getAllUsers = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const users = await User.find()
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 });

    const total = await User.countDocuments();

    return res.status(200).json(
        new ApiResponse(200, { users, total, page, totalPages: Math.ceil(total / limit) }, "All users fetched successfully")
    );
});