import { Router } from "express";
import { 
    createAppointment, 
    getAppointments, 
    updateAppointmentStatus, 
    completeAppointment 
} from "../controllers/appointment.controller.js";
import { verifyJWT, restrictTo } from "../middlewares/auth.middleware.js";

const router = Router();

// All appointment routes strictly require authentication
router.use(verifyJWT);

// Create a new appointment (Only CUSTOMERS)
router.route("/").post(
    restrictTo('CUSTOMER'), 
    createAppointment
);

// Get appointments (Customers see theirs, Kabadiwalas see pending/assigned)
router.route("/").get(getAppointments);

// Update status (e.g., Accept, On The Way) (Only KABADIWALAS or ADMINS)
router.route("/:id/status").patch(
    restrictTo('KABADIWALA', 'ADMIN'), 
    updateAppointmentStatus
);

// Complete the pickup with final weight and amount (Only KABADIWALAS)
router.route("/:id/complete").patch(
    restrictTo('KABADIWALA'), 
    completeAppointment
);

export default router;