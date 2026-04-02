import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

// Helper function to generate JWT token
const generateAccessToken = (userId) => {
    return jwt.sign({ _id: userId }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE || "7d",
    });
};

export const registerUser = asyncHandler(async (req, res) => {
    const { name, phone, password, role, vehicleDetails } = req.body;

    // 1. Validate incoming data
    if ([name, phone, password].some((field) => field?.trim() === "")) {
        throw new ApiError(400, "Name, phone, and password are required");
    }

    // 2. Check if user already exists
    const existingUser = await User.findOne({ phone });
    if (existingUser) {
        throw new ApiError(409, "User with this phone number already exists");
    }

    // 3. Create the user
    const user = await User.create({
        name,
        phone,
        password,
        role: role || 'CUSTOMER',
        vehicleDetails: role === 'KABADIWALA' ? vehicleDetails : undefined
    });

    // 4. Remove password from the response
    const createdUser = await User.findById(user._id);

    // 5. Generate Token
    const token = generateAccessToken(createdUser._id);

    return res.status(201).json(
        new ApiResponse(201, { user: createdUser, token }, "User registered successfully")
    );
});

export const loginUser = asyncHandler(async (req, res) => {
    const { phone, password } = req.body;

    if (!phone || !password) {
        throw new ApiError(400, "Phone number and password are required");
    }

    // Explicitly select the password field because it is set to select: false in the model
    const user = await User.findOne({ phone }).select("+password");

    if (!user) {
        throw new ApiError(404, "User does not exist");
    }

    const isPasswordValid = await user.isPasswordCorrect(password);

    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid credentials");
    }

    const token = generateAccessToken(user._id);
    
    // Remove password from the returned object
    user.password = undefined; 

    return res.status(200).json(
        new ApiResponse(200, { user, token }, "User logged in successfully")
    );
});