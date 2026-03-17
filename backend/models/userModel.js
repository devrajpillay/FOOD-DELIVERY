import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, default: "user" }, // 'user' or 'admin'
    cartData: { type: Object, default: {} },
  },
  { minimize: false },
); // minimize: false ensures empty objects aren't deleted

const userModel = mongoose.models.user || mongoose.model("user", userSchema);
export default userModel;
