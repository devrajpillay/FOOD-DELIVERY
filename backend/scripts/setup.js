import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import bcrypt from "bcrypt";
import validator from "validator";
import dotenv from "dotenv";
import { connectDB, disconnectDB } from "../config/db.js";
import foodModel from "../models/foodModel.js";
import userModel from "../models/userModel.js";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });

try {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if ((email || password) && (!email || !validator.isEmail(email) || !password || password.length < 12 || Buffer.byteLength(password) > 72)) {
    throw new Error("Set a valid ADMIN_EMAIL and ADMIN_PASSWORD with 12 characters or more (up to 72 bytes).");
  }
  await connectDB();
  await userModel.init();
  const seed = process.argv.includes("--seed");
  const addCuisines = process.argv.includes("--add-cuisines");
  if (seed || addCuisines) {
    const menu = JSON.parse(await readFile(new URL("./menu.json", import.meta.url)))
      .map((dish) => ({ ...dish, description: dish.description || dish.name.trim() }));
    if (seed && !await foodModel.exists({})) {
      await foodModel.insertMany(menu);
      console.log(`Added ${menu.length} dishes to the empty catalog.`);
    } else if (addCuisines) {
      const featured = menu.filter((dish) => dish._id);
      const inserts = await foodModel.bulkWrite(featured.map((dish) => ({
        updateOne: { filter: { _id: dish._id }, update: { $setOnInsert: dish }, upsert: true },
      })));
      const existing = menu.filter((dish) => dish.cuisine && !dish._id);
      const tags = await foodModel.bulkWrite(existing.map(({ name, image, cuisine }) => ({
        updateMany: { filter: { name, image, cuisine: { $exists: false } }, update: { $set: { cuisine } } },
      })));
      console.log(`Added ${inserts.upsertedCount} cuisine dishes and tagged ${tags.modifiedCount} existing dishes.`);
    }
  }
  if (email) {
    const user = await userModel.findOne({ email }).collation({ locale: "en", strength: 2 });
    if (user && user.role !== "admin") throw new Error("This email already belongs to a customer. Choose a different admin email.");
    if (user) {
      if (process.argv.includes("--reset-admin-password")) {
        user.password = await bcrypt.hash(password, 12);
        await user.save();
        console.log("Administrator password updated.");
      } else {
        console.log("Administrator already exists.");
      }
    } else {
      await userModel.create({ email, name: "Hiccups administrator", password: await bcrypt.hash(password, 12), role: "admin" });
      console.log("Administrator created.");
    }
  } else if (!seed && !addCuisines) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD, or pass --seed or --add-cuisines to update the catalog.");
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}
