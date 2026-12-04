import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { connectDB, disconnectDB } from "./config/db.js";
import { uploads, storefront, menuImages } from "./config/paths.js";
import userRouter from "./routes/userRoute.js";
import foodRouter from "./routes/foodRoute.js";
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import orderModel from "./models/orderModel.js";
import userModel from "./models/userModel.js";

dotenv.config({ path: fileURLToPath(new URL(".env", import.meta.url)), quiet: true });

const app = express();
app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.set("X-Content-Type-Options", "nosniff");
  next();
});
if (process.env.CORS_ORIGIN) app.use(cors({ origin: process.env.CORS_ORIGIN.split(",").map((origin) => origin.trim()) }));
app.use(express.json({ limit: "128kb" }));
app.get("/api/health", (_req, res) => res.json({ success: true }));
app.use("/api/auth", userRouter);
app.use("/api/food", foodRouter);
app.use("/api/cart", cartRouter);
app.use("/api/order", orderRouter);
app.use("/api", (_req, res) => res.status(404).json({ success: false, message: "Endpoint not found." }));
app.use("/images", express.static(uploads));
app.get(/^\/images\/(food_\d+\.png|cuisine-(?:american|indian|italian|mexican|chinese|japanese)\.webp)$/, (req, res) => res.sendFile(req.params[0], { root: menuImages }));
app.use("/images", (_req, res) => res.sendStatus(404));

const index = join(storefront, "index.html");
if (existsSync(index)) {
  app.use(express.static(storefront));
  app.get("/{*path}", (req, res) => {
    if (!req.accepts("html") || req.path.startsWith("/assets/")) return res.sendStatus(404);
    res.sendFile(index);
  });
} else {
  app.get("/", (_req, res) => res.send("Hiccups API"));
}

app.use((error, _req, res, _next) => {
  const status = error.code === "LIMIT_FILE_SIZE" ? 413 : error.name === "MulterError" ? 400 : error.status || 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ success: false, message: status === 413 ? "Upload an image under 5 MB." :
    status < 500 ? "Check the request and try again." : "Something went wrong. Please try again." });
});

try {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("Set JWT_SECRET to a value of at least 32 characters.");
  await mkdir(uploads, { recursive: true });
  await connectDB();
  await Promise.all([orderModel.init(), userModel.init()]);
  const port = process.env.PORT || 4000;
  const server = app.listen(port, () => console.log(`Hiccups listening on port ${port}`));
  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.once(signal, () => server.close(() => disconnectDB().finally(() => process.exit())));
  }
} catch (error) {
  console.error(error.message);
  await disconnectDB();
  process.exitCode = 1;
}
