import { randomUUID } from "node:crypto";
import { unlink, writeFile } from "node:fs/promises";
import { join, basename } from "node:path";
import mongoose from "mongoose";
import foodModel from "../models/foodModel.js";
import { uploads } from "../config/paths.js";
import cuisines from "../config/cuisines.json" with { type: "json" };

function imageExtension(buffer) {
  if (buffer.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (buffer.subarray(0, 3).equals(Buffer.from("ffd8ff", "hex"))) return "jpg";
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "webp";
}

async function deleteImage(image) {
  if (!image || basename(image) !== image || /^food_\d+\.png$/.test(image)) return;
  await unlink(join(uploads, image)).catch((error) => {
    if (error.code !== "ENOENT") console.error("Image cleanup failed", error.code);
  });
}

export async function saveFood(req, res) {
  const { name, description, category, price, cuisine } = req.body ?? {};
  const existing = req.params.id && mongoose.isObjectIdOrHexString(req.params.id)
    ? await foodModel.findById(req.params.id) : null;
  if (req.params.id && !existing) return res.status(404).json({ success: false, message: "Dish not found." });
  const values = { name, description, category };
  if (Object.values(values).some((value) => typeof value !== "string" || !value.trim() || value.length > 500) ||
      typeof price !== "string" || !/^\d+(\.\d{1,2})?$/.test(price) || Number(price) <= 0 || Number(price) > 10000) {
    return res.status(400).json({ success: false, message: "Enter a dish name, category, description and a valid price." });
  }

  if (cuisine !== undefined && cuisine !== "" && !cuisines.includes(cuisine)) {
    return res.status(400).json({ success: false, message: "Choose a cuisine from the list." });
  }

  const extension = req.file && imageExtension(req.file.buffer);
  if ((req.file && !extension) || (!req.file && !existing)) {
    return res.status(400).json({ success: false, message: "Choose a PNG, JPEG or WebP image." });
  }
  const image = extension ? `${randomUUID()}.${extension}` : existing.image;
  if (extension) await writeFile(join(uploads, image), req.file.buffer, { flag: "wx" });
  const fields = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
  Object.assign(fields, { price: Number(price), image });
  if (cuisine !== undefined) fields.cuisine = cuisine || null;
  try {
    const dish = existing
      ? await foodModel.findOneAndUpdate({ _id: existing.id, image: existing.image }, fields, { new: true, runValidators: true })
      : await foodModel.create(fields);
    if (!dish) {
      if (extension) await deleteImage(image);
      return res.status(409).json({ success: false, message: "This dish changed. Refresh and try again." });
    }
    if (extension && existing) await deleteImage(existing.image);
    res.status(existing ? 200 : 201).json({ success: true, data: dish });
  } catch (error) {
    if (extension) await deleteImage(image);
    throw error;
  }
}

export async function listFood(_req, res) {
  res.json({ success: true, data: await foodModel.find().sort({ _id: 1 }).lean() });
}

export async function removeFood(req, res) {
  const id = req.body?.id;
  const dish = mongoose.isObjectIdOrHexString(id) && await foodModel.findByIdAndDelete(id);
  if (!dish) return res.status(404).json({ success: false, message: "Dish not found." });
  await deleteImage(dish.image);
  res.json({ success: true });
}
