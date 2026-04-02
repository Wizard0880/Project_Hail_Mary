import mongoose, { Schema } from "mongoose";

const appointmentSchema = new Schema(
    {
        customer: { 
            type: Schema.Types.ObjectId, 
            ref: 'User', 
            required: true, 
            index: true 
        },
        kabadiwala: { 
            type: Schema.Types.ObjectId, 
            ref: 'User', 
            index: true 
        },
        scrapDetails: {
            category: { 
                type: String, 
                required: true 
            },
            estimatedWeight: { 
                type: Number, 
                required: true 
            },
        },
        pickupAddress: { 
            type: String, 
            required: true 
        },
        status: { 
            type: String, 
            enum: ['PENDING', 'ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'COMPLETED', 'CANCELLED'],
            default: 'PENDING',
            index: true
        },
        scheduledAt: { 
            type: Date, 
            required: true 
        },
        finalWeight: {
            type: Number
        },
        finalAmountPaid: {
            type: Number
        },
    }, 
    { timestamps: true }
);

export const Appointment = mongoose.model("Appointment", appointmentSchema);