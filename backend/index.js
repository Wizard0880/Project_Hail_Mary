import dotenv from "dotenv";
import { createServer } from "http";
import { app } from "./app.js";
import { connectDB } from "./config/db.js";
import { initializeSocket } from "./config/socket.js";
import { logger } from "./config/logger.js";

// Load Environment Variables
dotenv.config({
    path: "./.env"
});

const PORT = process.env.PORT || 8000;

// Connect to MongoDB
connectDB()
.then(() => {
    // Wrap Express app with Node's HTTP server to support WebSockets
    const httpServer = createServer(app);
    
    // Initialize Socket.io and make it accessible globally
    const io = initializeSocket(httpServer);
    app.set("io", io); 

    // Start listening
    const serverInstance = httpServer.listen(PORT, () => {
        logger.info(`⚙️ Server is running at port : ${PORT}`);
    });

    // Graceful Shutdown for Unhandled Rejections
    process.on('unhandledRejection', (err) => {
        logger.error(`UNHANDLED REJECTION! 💥 Shutting down... ${err.name}, ${err.message}`);
        serverInstance.close(() => process.exit(1));
    });

    // Graceful Shutdown for SIGTERM (e.g., Render/Railway deployments)
    process.on('SIGTERM', () => {
        logger.info('👋 SIGTERM RECEIVED. Shutting down gracefully');
        serverInstance.close(() => logger.info('💥 Process terminated!'));
    });
})
.catch((err) => {
    logger.error(`MongoDB connection failed !!! `, err);
});