import { createLogger, format, transports } from 'winston';

const { combine, timestamp, printf, colorize, errors } = format;

// Define custom log format
const customFormat = printf(({ level, message, timestamp, stack }) => {
    return `${timestamp} [${level}]: ${stack || message}`;
});

export const logger = createLogger({
    level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
    format: combine(
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }), // Capture full stack traces for errors
        customFormat
    ),
    transports: [
        // Save all errors to error.log
        new transports.File({ filename: 'logs/error.log', level: 'error' }),
        // Save all logs to combined.log
        new transports.File({ filename: 'logs/combined.log' }),
    ],
});

// If we're not in production, also log to the console with colors
if (process.env.NODE_ENV !== 'production') {
    logger.add(
        new transports.Console({
            format: combine(colorize(), customFormat),
        })
    );
}