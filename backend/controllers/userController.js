import userModel from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";

function session(user) {
  return {
    success: true,
    token: jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" }),
    role: user.role,
  };
}

export async function loginUser(req, res) {
  const { email, password } = req.body ?? {};
  const user = typeof email === "string" && await userModel.findOne({ email: email.trim() })
    .collation({ locale: "en", strength: 2 });
  if (!user || typeof password !== "string" || Buffer.byteLength(password) > 72 || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ success: false, message: "Invalid email or password." });
  }
  res.json(session(user));
}

export async function registerUser(req, res) {
  const { name, email, password } = req.body ?? {};
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100 ||
      typeof email !== "string" || !validator.isEmail(email.trim()) ||
      typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ success: false, message: "Enter a name, valid email and a password of at least 8 characters (up to 72 bytes)." });
  }
  const normalizedEmail = email.trim().toLowerCase();
  const exists = await userModel.exists({ email: normalizedEmail }).collation({ locale: "en", strength: 2 });
  if (exists) return res.status(409).json({ success: false, message: "This email already has an account." });
  try {
    const user = await userModel.create({
      name: name.trim(), email: normalizedEmail, password: await bcrypt.hash(password, 12),
    });
    res.status(201).json(session(user));
  } catch (error) {
    if (error.code !== 11000) throw error;
    res.status(409).json({ success: false, message: "This email already has an account." });
  }
}
