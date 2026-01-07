import mongoose from "mongoose";

// console.log(process.env.MONGODB_URI)
export const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Database connected");
    } catch (error) {
        console.log(error);
        process.exit(1);
    }
};