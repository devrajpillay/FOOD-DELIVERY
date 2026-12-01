import express from "express";
import { loginUser, registerUser } from "../controllers/userController.js";
import authenticate from "../middleware/auth.js";

const router = express.Router();
router.post("/register", registerUser);
router.post("/login", loginUser);
router.get("/me", authenticate, (req, res) => {
  const { name, email, role } = req.user;
  res.json({ success: true, name, email, role });
});
export default router;
