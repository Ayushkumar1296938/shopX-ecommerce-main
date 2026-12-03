import mongoose from "mongoose";
import Order from "../models/Order.js";

const isValidObjectId = (value) =>
  typeof value === "string" && /^[0-9a-fA-F]{24}$/.test(value);

const buildNormalizedItems = (body = {}) => {
  const rawItems =
    (Array.isArray(body.items) && body.items.length > 0 && body.items) ||
    (Array.isArray(body.orderItems) &&
      body.orderItems.length > 0 &&
      body.orderItems) ||
    [];

  if (rawItems.length > 0) {
    return rawItems.map((item) => {
      const qty = Math.max(1, Number(item.quantity ?? item.qty ?? 1) || 1);
      const price = Math.max(0, Number(item.unitPrice ?? item.price ?? 0) || 0);
      const rawRef = item.product || item.productId || item._id || item.id;
      const refStr = rawRef ? String(rawRef) : "";
      const validProdId = isValidObjectId(refStr)
        ? new mongoose.Types.ObjectId(refStr)
        : undefined;

      return {
        ...(validProdId ? { product: validProdId } : {}),
        ...(refStr ? { productId: refStr } : {}),
        name:
          item.name ||
          item.title ||
          item.productName ||
          body.selectedProduct ||
          "GARVIKS Product",
        category: item.category || body.category || "Projectors & Screens",
        variant: item.variant || item.selectedVariant || "Standard",
        image: item.image || "",
        quantity: qty,
        qty,
        unitPrice: price,
        price,
      };
    });
  }

  const qty = Math.max(
    0,
    Number(body.totalQuantity ?? body.quantity ?? body.qty ?? 0) || 0,
  );
  if (qty <= 0 && !body.selectedProduct && !body.productName) {
    return [];
  }

  const resolvedQty = qty > 0 ? qty : 1;
  const unitPrice = Math.max(0, Number(body.unitPrice ?? body.price ?? 0) || 0);
  const rawProd = body.productId || body.product;
  const prodStr = rawProd ? String(rawProd) : "";
  const validProdId = isValidObjectId(prodStr)
    ? new mongoose.Types.ObjectId(prodStr)
    : undefined;

  return [
    {
      ...(validProdId ? { product: validProdId } : {}),
      ...(prodStr ? { productId: prodStr } : {}),
      name: body.selectedProduct || body.productName || "GARVIKS Inquiry Item",
      category: body.category || "Projectors & Screens",
      variant: body.variant || body.selectedVariant || "Standard",
      quantity: resolvedQty,
      qty: resolvedQty,
      unitPrice,
      price: unitPrice,
    },
  ];
};

const createOrder = async (req, res) => {
  try {
    const body = req.body || {};
    const normalizedItems = buildNormalizedItems(body);

    if (normalizedItems.length === 0) {
      return res.status(400).json({ message: "No order items" });
    }

    const totalQuantity =
      Number(body.totalQuantity ?? body.quantity ?? body.qty) ||
      normalizedItems.reduce((sum, item) => sum + item.quantity, 0);

    const computedItemsPrice = normalizedItems.reduce(
      (sum, item) => sum + item.quantity * (item.unitPrice || item.price || 0),
      0,
    );

    const itemsPrice = Math.max(
      0,
      Number(body.itemsPrice ?? computedItemsPrice) || 0,
    );
    const shippingPrice = Math.max(0, Number(body.shippingPrice ?? 0) || 0);
    const discountAmount = Math.max(0, Number(body.discountAmount ?? 0) || 0);
    const totalPrice = Math.max(
      0,
      Number(
        body.finalAmount ??
          body.totalAmount ??
          body.totalPrice ??
          itemsPrice - discountAmount + shippingPrice,
      ) || 0,
    );

    const selectedProduct =
      body.selectedProduct ||
      normalizedItems
        .map((item) => `${item.name} (x${item.quantity})`)
        .join(", ");

    const deliveryAddress =
      body.deliveryAddress ||
      (typeof body.shippingAddress === "string"
        ? body.shippingAddress
        : [
            body.shippingAddress?.address,
            body.shippingAddress?.city,
            body.shippingAddress?.state,
            body.shippingAddress?.postalCode,
            body.shippingAddress?.country,
          ]
            .filter(Boolean)
            .join(", ")) ||
      "";

    const orderedAt = body.orderedAt ? new Date(body.orderedAt) : new Date();
    const validOrderedAt = Number.isNaN(orderedAt.getTime())
      ? new Date()
      : orderedAt;

    const candidateUser = req.user?._id || body.user;
    const validUserId =
      candidateUser && isValidObjectId(String(candidateUser))
        ? candidateUser
        : undefined;

    const order = new Order({
      ...(validUserId ? { user: validUserId } : {}),
      customerName: body.customerName || req.user?.name || "Customer",
      mobileNumber: body.mobileNumber || body.phone || "",
      email: body.email || req.user?.email || "",
      deliveryAddress,
      selectedProduct,
      items: normalizedItems,
      orderItems: normalizedItems,
      quantity: totalQuantity,
      totalQuantity,
      shippingAddress:
        typeof body.shippingAddress === "object" && body.shippingAddress !== null
          ? body.shippingAddress
          : {
              fullName: body.customerName || req.user?.name || "Customer",
              address: deliveryAddress,
              country: "India",
              phone: body.mobileNumber || body.phone || "",
              email: body.email || req.user?.email || "",
            },
      itemsPrice,
      shippingPrice,
      totalPrice,
      finalAmount: totalPrice,
      couponCode: (body.couponCode || "").toString().trim().toUpperCase(),
      discountAmount,
      additionalRequirements:
        body.additionalRequirements || body.notes || body.message || "",
      paymentMethod: body.paymentMethod || "Inquiry / Executive Follow-up",
      paymentResult: body.paymentResult,
      isPaid: Boolean(
        body.paymentResult?.status === "captured" ||
          body.paymentResult?.status === "paid",
      ),
      paidAt: body.paymentResult ? Date.now() : null,
      paymentStatus: body.paymentResult?.status ? "Paid" : "Pending",
      status: body.status || "new",
      orderedAt: validOrderedAt,
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error) {
    console.error("Create order error:", error);
    const statusCode = error.name === "ValidationError" ? 400 : 500;
    res
      .status(statusCode)
      .json({ message: error.message || "Unable to create order" });
  }
};

const getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({
      createdAt: -1,
    });
    res.json(orders);
  } catch (error) {
    console.error("Get user orders error:", error);
    res.status(500).json({ message: error.message || "Unable to load orders" });
  }
};

const getOrderById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = await Order.findById(req.params.id).populate(
      "user",
      "name email",
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const ownerId = order.user?._id ? order.user._id.toString() : "";
    if (
      ownerId &&
      req.user?._id &&
      ownerId !== req.user._id.toString() &&
      !req.user.isAdmin
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to view this order" });
    }

    res.json(order);
  } catch (error) {
    console.error("Get order by id error:", error);
    res.status(500).json({ message: error.message || "Unable to load order" });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    console.error("Get all orders error:", error);
    res.status(500).json({ message: error.message || "Unable to load orders" });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (req.body?.status) {
      order.status = req.body.status;
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    console.error("Update order status error:", error);
    res
      .status(500)
      .json({ message: error.message || "Unable to update order status" });
  }
};

export {
  createOrder,
  getUserOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
};
