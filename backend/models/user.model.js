import mongoose, { Schema } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new Schema(
    {
        name: { 
            type: String, 
            required: [true, "Name is required"], 
            trim: true 
        },
        phone: { 
            type: String, 
            required: [true, "Phone number is required"], 
            unique: true, 
            index: true 
        },
        password: { 
            type: String, 
            required: [true, "Password is required"], 
            select: false 
        },
        role: { 
            type: String, 
            enum: ['CUSTOMER', 'KABADIWALA', 'ADMIN'], 
            default: 'CUSTOMER' 
        },
        status: { 
            type: String, 
            enum: ['ONLINE', 'OFFLINE'], 
            default: 'OFFLINE' 
        },
        vehicleDetails: { 
            type: String // Only applicable for KABADIWALA
        }, 
        active: { 
            type: Boolean, 
            default: true, 
            select: false 
        }
    }, 
    { timestamps: true }
);

// Pre-save hook to hash password
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Instance method to check password
userSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password);
};

export const User = mongoose.model("User", userSchema);