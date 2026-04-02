import { User } from "../models/user.model.js";
import { getDistanceFromLatLonInKm } from "../utils/calculateDistance.js";
import { logger } from "../config/logger.js";

/**
 * Finds all online Kabadiwalas within a specified radius
 * * @param {Number} customerLat - Customer's latitude
 * @param {Number} customerLng - Customer's longitude
 * @param {Number} maxRadiusKm - Maximum distance in kilometers (default 10km)
 * @returns {Array} List of nearby available Kabadiwalas
 */
export const findNearbyKabadiwalas = async (customerLat, customerLng, maxRadiusKm = 10) => {
    try {
        // 1. Fetch all Kabadiwalas who are currently ONLINE
        const availableKabadiwalas = await User.find({ 
            role: 'KABADIWALA', 
            status: 'ONLINE' 
        }).select("-password");

        const nearbyKabadiwalas = [];

        // 2. Calculate distance for each (Assuming you update their location in DB periodically)
        // Note: For a massive scale app, use MongoDB GeoJSON $near queries. 
        // This array iteration works well for MVP/Medium scale.
        availableKabadiwalas.forEach((kabadiwala) => {
            if (kabadiwala.currentLocation?.lat && kabadiwala.currentLocation?.lng) {
                const distance = getDistanceFromLatLonInKm(
                    customerLat, 
                    customerLng, 
                    kabadiwala.currentLocation.lat, 
                    kabadiwala.currentLocation.lng
                );

                if (distance <= maxRadiusKm) {
                    nearbyKabadiwalas.push({
                        ...kabadiwala._doc,
                        distanceAway: parseFloat(distance.toFixed(2)) // Keep 2 decimal places
                    });
                }
            }
        });

        // 3. Sort by closest distance
        nearbyKabadiwalas.sort((a, b) => a.distanceAway - b.distanceAway);

        return nearbyKabadiwalas;
    } catch (error) {
        logger.error(`Location Service Error: Failed to find nearby Kabadiwalas. Reason: ${error.message}`);
        throw new Error("Could not fetch nearby Kabadiwalas");
    }
};