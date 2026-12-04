import mongoose from "mongoose";
import cuisines from "../config/cuisines.json" with { type: "json" };

const foodSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  image: { type: String, required: true },
  cuisine: { type: String, enum: cuisines },
  category: { type: String, required: true },
});

const foodModel = mongoose.models.food || mongoose.model("food", foodSchema);
export default foodModel;
