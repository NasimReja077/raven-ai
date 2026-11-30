import mongoose from "mongoose";

const connectDatabase = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is not defined");
  }

  const connectionInstance = await mongoose.connect(process.env.MONGODB_URI);

  console.log("\n✅ MongoDB connected!");
  console.log(`DB HOST: ${connectionInstance.connection.host}`);
  return connectionInstance;
};

export default connectDatabase;