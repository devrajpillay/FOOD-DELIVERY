import mongoose from "mongoose";
import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import foodModel from "../models/foodModel.js";

const statuses = ["Food Processing", "Out for delivery", "Delivered"];
const requiredAddress = ["firstName", "lastName", "email", "street", "city", "state", "phone"];
const addressFields = [...requiredAddress, "zipcode", "country"];

export async function placeOrder(req, res) {
  const { items, address, paymentMethod = "cod" } = req.body ?? {};
  const requestId = req.get("Idempotency-Key");
  if (requestId && !/^[\w-]{8,100}$/.test(requestId)) {
    return res.status(400).json({ success: false, message: "Invalid checkout request." });
  }
  const checkoutKey = requestId ? `${req.user.id}:${requestId}` : undefined;
  if (checkoutKey) {
    const existing = await orderModel.findOne({ checkoutKey });
    if (existing) return res.json({ success: true, data: existing });
  }

  if (paymentMethod !== "cod" || !Array.isArray(items) || !items.length || items.length > 100 ||
      requiredAddress.some((field) => typeof address?.[field] !== "string" || !address[field].trim() || address[field].length > 200)) {
    return res.status(400).json({ success: false, message: "Check your basket and delivery details. Payment is cash on delivery." });
  }

  const quantities = new Map();
  for (const item of items) {
    const rawId = item?.id ?? item?._id;
    const id = typeof rawId === "string" ? rawId.toLowerCase() : "";
    const quantity = item?.quantity;
    if (!mongoose.isObjectIdOrHexString(id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99 || quantities.has(id)) {
      return res.status(400).json({ success: false, message: "Check the quantities in your basket." });
    }
    quantities.set(id, quantity);
  }
  const dishes = await foodModel.find({ _id: { $in: [...quantities.keys()] } }).lean();
  if (dishes.length !== quantities.size) {
    return res.status(409).json({ success: false, message: "A dish is no longer available. Refresh the menu and try again." });
  }
  const orderItems = dishes.map(({ _id, name, price, image }) => ({ _id, name, price, image, quantity: quantities.get(String(_id)) }));
  const cleanAddress = Object.fromEntries(addressFields.filter((field) => typeof address[field] === "string")
    .map((field) => [field, address[field].trim().slice(0, 200)]));
  const amount = (orderItems.reduce((sum, item) => sum + Math.round(item.price * 100) * item.quantity, 0) + 200) / 100;
  let order;
  try {
    order = await orderModel.create({ userId: req.user.id, items: orderItems, amount, address: cleanAddress, checkoutKey, paymentMethod });
  } catch (error) {
    if (error.code !== 11000 || !checkoutKey) throw error;
    order = await orderModel.findOne({ checkoutKey });
    if (!order) throw error;
    return res.json({ success: true, data: order });
  }

  const updates = Object.fromEntries([...quantities].map(([id, quantity]) => {
    const field = `cartData.${id}`;
    return [field, { $max: [0, { $subtract: [{ $ifNull: [`$${field}`, 0] }, quantity] }] }];
  }));
  try {
    await userModel.updateOne({ _id: req.user.id }, [{ $set: updates }], { updatePipeline: true });
  } catch (error) {
    console.error("Order saved, basket cleanup failed", error.message);
  }
  res.status(201).json({ success: true, data: order });
}

export async function userOrders(req, res) {
  const data = await orderModel.find({ userId: req.user.id }).sort({ date: -1 }).lean();
  res.json({ success: true, data });
}

export async function listOrders(_req, res) {
  const data = await orderModel.find().sort({ date: -1 }).lean();
  res.json({ success: true, data });
}

export async function updateStatus(req, res) {
  const { orderId, status } = req.body ?? {};
  if (!mongoose.isObjectIdOrHexString(orderId) || !statuses.includes(status)) {
    return res.status(400).json({ success: false, message: "Choose a valid order status." });
  }
  const data = await orderModel.findByIdAndUpdate(orderId, { status }, { new: true });
  if (!data) return res.status(404).json({ success: false, message: "Order not found." });
  res.json({ success: true, data });
}
