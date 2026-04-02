import { Appointment } from "../models/appointment.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { sendNotification } from "../services/notification.service.js";

export const createAppointment = asyncHandler(async (req, res) => {
    const { scrapDetails, pickupAddress, scheduledAt } = req.body;

    if (!scrapDetails || !pickupAddress || !scheduledAt) {
        throw new ApiError(400, "Scrap details, pickup address, and schedule date are required");
    }

    const appointment = await Appointment.create({
        customer: req.user._id,
        scrapDetails,
        pickupAddress,
        scheduledAt
    });

    // Notify active Kabadiwalas via Socket.io
    const io = req.app.get("io");
    if (io) {
        io.emit("new_appointment_request", appointment);
    }

    return res.status(201).json(
        new ApiResponse(201, appointment, "Appointment created successfully")
    );
});

export const getAppointments = asyncHandler(async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    let query = {};
    
    // Logic based on User Role
    if (req.user.role === 'CUSTOMER') {
        query = { customer: req.user._id };
    } else if (req.user.role === 'KABADIWALA') {
        query = { $or: [{ status: 'PENDING' }, { kabadiwala: req.user._id }] };
    }

    const appointments = await Appointment.find(query)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .populate("customer", "name phone")
        .populate("kabadiwala", "name phone vehicleDetails");

    const total = await Appointment.countDocuments(query);

    return res.status(200).json(
        new ApiResponse(200, { appointments, total, page, totalPages: Math.ceil(total / limit) }, "Appointments fetched successfully")
    );
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    const appointment = await Appointment.findById(id);

    if (!appointment) {
        throw new ApiError(404, "Appointment not found");
    }

    // Logic for a Kabadiwala accepting a pending appointment
    if (status === 'ACCEPTED' && appointment.status === 'PENDING') {
        appointment.kabadiwala = req.user._id;
    }

    appointment.status = status;
    await appointment.save();

    const io = req.app.get("io");

    // 1. Use the notification service to alert the customer
    await sendNotification(
        io, 
        appointment.customer, 
        "Appointment Update", 
        `Your appointment status has been updated to: ${status}`, 
        "APPOINTMENT"
    );

    // 2. Broadcast the live status update to the specific appointment room for UI updates
    if (io) {
        io.to(appointment._id.toString()).emit("appointment_status_changed", {
            appointmentId: appointment._id,
            status: appointment.status
        });
    }

    return res.status(200).json(
        new ApiResponse(200, appointment, `Appointment status updated to ${status}`)
    );
});

export const completeAppointment = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { finalWeight, finalAmountPaid } = req.body;

    const appointment = await Appointment.findById(id);

    if (!appointment) {
        throw new ApiError(404, "Appointment not found");
    }

    // Verify the Kabadiwala trying to complete it is the one assigned
    if (appointment.kabadiwala?.toString() !== req.user._id.toString()) {
        throw new ApiError(403, "You are not authorized to complete this specific appointment");
    }

    appointment.status = 'COMPLETED';
    appointment.finalWeight = finalWeight;
    appointment.finalAmountPaid = finalAmountPaid;
    await appointment.save();

    const io = req.app.get("io");

    // 1. Alert the customer that the job is done and show the final amount
    await sendNotification(
        io, 
        appointment.customer, 
        "Pickup Completed", 
        `Your scrap pickup is complete. Final amount paid: ₹${finalAmountPaid}`, 
        "APPOINTMENT"
    );

    // 2. Update the room so the customer's tracking screen changes to 'Completed'
    if (io) {
        io.to(appointment._id.toString()).emit("appointment_status_changed", {
            appointmentId: appointment._id,
            status: appointment.status
        });
    }

    return res.status(200).json(
        new ApiResponse(200, appointment, "Appointment marked as completed")
    );
});