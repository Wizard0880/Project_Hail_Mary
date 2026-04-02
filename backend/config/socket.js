import { Server } from "socket.io";
import { logger } from "./logger.js";

export const initializeSocket = (httpServer) => {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CORS_ORIGIN || "*", 
            methods: ["GET", "POST", "PUT", "DELETE"],
            credentials: true
        }
    });

    io.on("connection", (socket) => {
        logger.info(`Socket connected: ${socket.id}`);

        // Customer/Kabadiwala join a private room tied to their specific appointment ID
        socket.on("join_appointment_room", (appointmentId) => {
            socket.join(appointmentId);
            logger.info(`Socket ${socket.id} joined appointment room: ${appointmentId}`);
        });

        // Kabadiwala emits their live location to the room
        socket.on("update_location", ({ appointmentId, latitude, longitude }) => {
            io.to(appointmentId).emit("location_updated", { latitude, longitude });
        });

        // Handle real-time status updates (e.g., PENDING -> ON_THE_WAY)
        socket.on("status_change", ({ appointmentId, status }) => {
            io.to(appointmentId).emit("appointment_status_changed", { appointmentId, status });
        });

        socket.on("disconnect", () => {
            logger.info(`Socket disconnected: ${socket.id}`);
        });
    });

    return io;
};