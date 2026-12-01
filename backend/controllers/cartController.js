import mongoose from "mongoose";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";

const validId = (id) => typeof id === "string" && mongoose.isObjectIdOrHexString(id);

export async function addToCart(req, res) {
  const { itemId } = req.body ?? {};
  if (!validId(itemId) || !await foodModel.exists({ _id: itemId })) {
    return res.status(404).json({ success: false, message: "This dish is unavailable." });
  }
  const key = `cartData.${itemId.toLowerCase()}`;
  const user = await userModel.findOneAndUpdate(
    { _id: req.user.id, [key]: { $not: { $gte: 99 } } },
    { $inc: { [key]: 1 } },
    { new: true, projection: "cartData" },
  );
  if (!user) return res.status(409).json({ success: false, message: "You can add up to 99 of each dish." });
  res.json({ success: true, cartData: user.cartData });
}

export async function removeFromCart(req, res) {
  const { itemId } = req.body ?? {};
  if (!validId(itemId)) return res.status(400).json({ success: false, message: "Invalid dish." });
  const key = `cartData.${itemId.toLowerCase()}`;
  const user = await userModel.findOneAndUpdate(
    { _id: req.user.id, [key]: { $gt: 0 } },
    { $inc: { [key]: -1 } },
    { new: true, projection: "cartData" },
  );
  if (!user) return getCart(req, res);
  res.json({ success: true, cartData: user.cartData });
}

export async function getCart(req, res) {
  const user = await userModel.findById(req.user.id).select("cartData");
  res.json({ success: true, cartData: user?.cartData ?? {} });
}

export async function mergeCart(req, res) {
  const incoming = req.body?.items;
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
    return res.status(400).json({ success: false, message: "Invalid basket." });
  }
  const items = Object.entries(incoming).map(([id, quantity]) => [id.toLowerCase(), quantity]);
  if (items.length > 100 || new Set(items.map(([id]) => id)).size !== items.length || items.some(([id, quantity]) => !validId(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99)) {
    return res.status(400).json({ success: false, message: "Invalid basket." });
  }
  const available = await foodModel.find({ _id: { $in: items.map(([id]) => id) } }).select("_id").lean();
  const ids = new Set(available.map(({ _id }) => String(_id)));
  const updates = Object.fromEntries(items.filter(([id]) => ids.has(id)).map(([id, quantity]) => [
    `cartData.${id}`, { $min: [99, { $add: [quantity, { $ifNull: [`$cartData.${id}`, 0] }] }] },
  ]));
  if (Object.keys(updates).length) {
    await userModel.updateOne({ _id: req.user.id }, [{ $set: updates }], { updatePipeline: true });
  }
  return getCart(req, res);
}
