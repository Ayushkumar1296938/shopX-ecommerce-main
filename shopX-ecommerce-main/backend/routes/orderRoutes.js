import express from "express";
import {
  createOrder,
  getUserOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { protect, admin } from "../middleware/authMiddleware.js";

const router = express.Router();

// Allow order inquiry submission (keep `protect` if inquiries require login, or remove `protect` for guest inquiries)
router.post("/", protect, createOrder);

// Logged-in user's own order inquiries
router.get("/", protect, getUserOrders);
router.get("/myorders", protect, getUserOrders);

// Admin routes for all GARVIKS order inquiries & status updates
router.get("/admin/all", protect, admin, getAllOrders);
router.put("/:id", protect, admin, updateOrderStatus);
router.put("/:id/status", protect, admin, updateOrderStatus);

// Single order inquiry lookup
router.get("/:id", protect, getOrderById);

export default router;
