import mongoose from "mongoose";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

let localMongo;

export async function connectDB() {
  let uri = process.env.MONGO_URI;
  if (process.env.LOCAL_MONGO === "1") {
    if (process.env.NODE_ENV === "production") throw new Error("LOCAL_MONGO is development-only");
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    const dbPath = fileURLToPath(new URL("../.local/mongo", import.meta.url));
    await mkdir(dbPath, { recursive: true });
    localMongo = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: "wiredTiger" } });
    uri = localMongo.getUri("hiccups");
  }
  if (!uri) throw new Error("Set MONGO_URI or LOCAL_MONGO=1");
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

export async function disconnectDB() {
  await mongoose.disconnect();
  await localMongo?.stop();
}
