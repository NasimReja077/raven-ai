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

if (!process.env.GROQ_API_KEY && !process.env.GEMINI_API_KEY) {
     console.warn("GROQ_API_KEY and GEMINI_API_KEY are not set; AI text generation is unavailable")
}

if (!process.env.GEMINI_API_KEY) {
     console.warn("GEMINI_API_KEY is not set; AI embeddings are unavailable")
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
     GROQ_API_KEY: process.env.GROQ_API_KEY,
     GROQ_MODEL: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
     GEMINI_API_KEY: process.env.GEMINI_API_KEY,
     GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-2.5-flash",
     GEMINI_EMBED_MODEL: process.env.GEMINI_EMBED_MODEL || "gemini-embedding-001",
}