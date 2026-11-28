import dotenv from "dotenv";

dotenv.config()

if (!process.env.MONGODB_URI) {
     throw new Error("MONGODB_URI is not defined in envirorment variarable")
}

if (!process.env.JWT_SECRET){
     throw new Error("JWT_SECRET is not defined in environment variables")
}

if (!process.env.GOOGLE_CLIENT_ID){
     throw new Error("GOOGLE_CLIENT_ID is not defined in environment variables")
}

if (!process.env.GOOGLE_CLIENT_SECRET){
     throw new Error("GOOGLE_CLIENT_SECRET is not defined in environment variables")
}

if (!process.env.NODE_ENV){
     throw new Error("NODE_ENV is not defined in environment variables")
}

if (!process.env.CLOUDINARY_CLOUD_NAME){
     throw new Error("CLOUDINARY_CLOUD_NAME is not defined in environment variables")
}

if (!process.env.CLOUDINARY_API_KEY){
    throw new Error("CLOUDINARY_API_KEY is not defined in environment variables")
}

if (!process.env.CLOUDINARY_API_SECRET){
    throw new Error("CLOUDINARY_API_SECRET is not defined in environment variables")
}

if (!process.env.REDIS_URL){
    throw new Error("REDIS_URL is not defined in environment variables")
}

export const config = {
     MONGODB_URI: process.env.MONGODB_URI,
     JWT_SECRET: process.env.JWT_SECRET,
     GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
     GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
     NODE_ENV: process.env.NODE_ENV || "development",
     REDIS_URL: process.env.REDIS_URL,
     CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
     CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
     CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
}