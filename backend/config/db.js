import mongoose from "mongoose";
import { logger } from "./logger.js";

export const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(process.env.MONGO_URI);
        logger.info(`\n MongoDB connected !! DB HOST: ${connectionInstance.connection.host}`);
    } catch (error) {
        logger.error(`MongoDB connection FAILED: ${error.message}`);
        process.exit(1); // Exit process with failure
    }
};