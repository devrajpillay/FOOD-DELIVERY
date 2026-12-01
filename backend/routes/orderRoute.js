import express from "express";
import {
  placeOrder,
  userOrders,
  listOrders,
  updateStatus,
} from "../controllers/orderController.js";
import authMiddleware, { requireAdmin } from "../middleware/auth.js";

const orderRouter = express.Router();

orderRouter.post("/place", authMiddleware, placeOrder);
orderRouter.post("/userorders", authMiddleware, userOrders);
orderRouter.get("/list", authMiddleware, requireAdmin, listOrders);
orderRouter.post("/status", authMiddleware, requireAdmin, updateStatus);

export default orderRouter;
