import { Notification } from "../models/notification.model.js";
import { logger } from "../config/logger.js";

/**
 * Creates a notification in the DB and pushes it via WebSockets
 * * @param {Object} io - The Socket.io instance
 * @param {String} userId - The MongoDB ObjectId of the receiving user
 * @param {String} title - Notification title
 * @param {String} message - Notification body
 * @param {String} type - Type of notification ('INFO', 'APPOINTMENT', 'SYSTEM')
 * @returns {Object} The created notification document
 */
export const sendNotification = async (io, userId, title, message, type = "INFO") => {
    try {
        // 1. Save notification to database
        const notification = await Notification.create({
            user: userId,
            title,
            message,
            type
        });

        // 2. Emit real-time socket event if the user is currently connected
        if (io) {
            // We use the userId as the socket room name for personal notifications
            io.to(userId.toString()).emit("new_notification", notification);
        }

        return notification;
    } catch (error) {
        // We log the error but don't throw an ApiError so it doesn't crash the main request flow
        logger.error(`Notification Service Error: Failed to send notification to ${userId}. Reason: ${error.message}`);
        return null; 
    }
};

/**
 * Marks all unread notifications as read for a specific user
 * * @param {String} userId - The MongoDB ObjectId of the user
 */
export const markAllAsRead = async (userId) => {
    try {
        await Notification.updateMany(
            { user: userId, isRead: false },
            { $set: { isRead: true } }
        );
        return true;
    } catch (error) {
        logger.error(`Notification Service Error: Failed to mark notifications as read for ${userId}`);
        return false;
    }
};