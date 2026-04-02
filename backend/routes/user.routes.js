import { Router } from "express";
// Import auth functions from auth.controller
import { registerUser, loginUser } from "../controllers/auth.controller.js";
// Import user functions from user.controller
import { getUserProfile, toggleKabadiwalaAvailability, getAllUsers } from "../controllers/user.controller.js"; 
import { verifyJWT, restrictTo } from "../middlewares/auth.middleware.js";

const router = Router();

// --- Public Routes ---
router.route("/register").post(registerUser);
router.route("/login").post(loginUser);

// --- Protected Routes (Requires Login) ---
// We use a middleware for all routes below this point
router.use(verifyJWT);

router.route("/profile").get(getUserProfile);

// --- Role-Specific Protected Routes ---
// Only Kabadiwalas can toggle their availability
router.route("/availability").patch(
    restrictTo('KABADIWALA'), 
    toggleKabadiwalaAvailability
);

// Only Admins can fetch all users
router.route("/admin/all-users").get(
    restrictTo('ADMIN'), 
    getAllUsers
);

export default router;