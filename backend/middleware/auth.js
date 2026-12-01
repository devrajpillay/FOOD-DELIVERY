import jwt from "jsonwebtoken";
import userModel from "../models/userModel.js";

export default async function authenticate(req, res, next) {
  const token = req.get("authorization")?.match(/^Bearer (.+)$/i)?.[1] || req.get("token");
  let id;
  try {
    ({ id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] }));
  } catch {
    return res.status(401).json({ success: false, message: "Please sign in to continue." });
  }
  const user = await userModel.findById(id).select("name email role");
  if (!user) return res.status(401).json({ success: false, message: "Please sign in again." });
  req.user = user;
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Administrator access required." });
  }
  next();
}
