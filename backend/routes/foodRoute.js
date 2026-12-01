import express from "express";
import multer from "multer";
import { saveFood, listFood, removeFood } from "../controllers/foodController.js";
import authenticate, { requireAdmin } from "../middleware/auth.js";

const router = express.Router();
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 4, fieldSize: 4096 } });
router.get("/list", listFood);
router.post("/add", authenticate, requireAdmin, upload.single("image"), saveFood);
router.patch("/:id", authenticate, requireAdmin, upload.single("image"), saveFood);
router.post("/remove", authenticate, requireAdmin, removeFood);
export default router;
