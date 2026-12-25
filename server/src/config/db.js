import mongoose from "mongoose";

export async function connectDB(uri) {
  if (!uri) {
    throw new Error("MONGODB_URI is missing. Check server/.env");
  }
  await mongoose.connect(uri);
  console.log(`Database connected: ${mongoose.connection.name}`);
}

export function assertDbReady() {
  if (mongoose.connection.readyState !== 1) {
    const err = new Error("Database unavailable");
    err.status = 503;
    throw err;
  }
}

export function withDbReady(store) {
  return Object.fromEntries(
    Object.entries(store).map(([key, fn]) => [
      key,
      typeof fn === "function" &&
      key !== "serializeUser" &&
      key !== "serializeRole"
        ? async function (...args) {
            assertDbReady();
            return fn.apply(this, args);
          }
        : fn,
    ]),
  );
}
