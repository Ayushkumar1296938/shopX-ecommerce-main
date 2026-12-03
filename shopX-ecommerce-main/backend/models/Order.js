import mongoose from "mongoose";

const isValidObjectId = (val) =>
  typeof val === "string" && /^[0-9a-fA-F]{24}$/.test(val);

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.Mixed,
      default: undefined,
    },
    productId: {
      type: String,
      default: "",
    },
    name: {
      type: String,
      required: true,
      default: "GARVIKS Product",
    },
    category: {
      type: String,
      default: "Projectors & Screens",
    },
    variant: {
      type: String,
      default: "Standard",
    },
    image: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      required: true,
      default: 0,
    },
    unitPrice: {
      type: Number,
      default: 0,
    },
    quantity: {
      type: Number,
      required: true,
      default: 1,
    },
    qty: {
      type: Number,
      default: 1,
    },
  },
  { _id: false },
);

const orderSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.Mixed,
      default: undefined,
    },

    // GARVIKS Order Inquiry Customer & Requirement Fields
    customerName: {
      type: String,
      default: "",
    },
    mobileNumber: {
      type: String,
      default: "",
    },
    email: {
      type: String,
      default: "",
    },
    deliveryAddress: {
      type: String,
      default: "",
    },
    selectedProduct: {
      type: String,
      default: "",
    },
    quantity: {
      type: Number,
      default: 1,
    },
    totalQuantity: {
      type: Number,
      default: 1,
    },
    couponCode: {
      type: String,
      default: "",
    },
    discountAmount: {
      type: Number,
      default: 0,
    },
    additionalRequirements: {
      type: String,
      default: "",
    },
    orderedAt: {
      type: Date,
      default: Date.now,
    },

    // Standardized Items Arrays
    items: [orderItemSchema],
    orderItems: [orderItemSchema],

    // Flexible Shipping Address
    shippingAddress: {
      fullName: { type: String, default: "" },
      address: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      postalCode: { type: String, default: "" },
      country: { type: String, default: "India" },
      phone: { type: String, default: "" },
      email: { type: String, default: "" },
    },

    paymentMethod: {
      type: String,
      default: "Inquiry / Executive Follow-up",
    },

    paymentResult: {
      id: String,
      status: String,
      update_time: String,
      email_address: String,
    },

    itemsPrice: {
      type: Number,
      default: 0,
    },

    shippingPrice: {
      type: Number,
      default: 0,
    },

    totalPrice: {
      type: Number,
      default: 0,
    },

    finalAmount: {
      type: Number,
      default: 0,
    },

    isPaid: {
      type: Boolean,
      default: false,
    },

    paidAt: Date,

    paymentStatus: {
      type: String,
      default: "Pending",
    },

    status: {
      type: String,
      default: "new",
    },
  },
  {
    timestamps: true,
    strict: false,
  },
);

orderSchema.pre("validate", function normalizeOrderDocument() {
  if (this.user && !isValidObjectId(String(this.user))) {
    this.user = undefined;
  }

  const rawItems =
    Array.isArray(this.items) && this.items.length > 0
      ? this.items
      : Array.isArray(this.orderItems) && this.orderItems.length > 0
        ? this.orderItems
        : [];

  const normalizedItems = rawItems.map((it) => {
    const qty = Math.max(1, Number(it.quantity ?? it.qty ?? 1) || 1);
    const unitPrice = Math.max(0, Number(it.price ?? it.unitPrice ?? 0) || 0);
    const rawProd = it.product ?? it.productId ?? "";
    const prodVal = isValidObjectId(String(rawProd))
      ? new mongoose.Types.ObjectId(String(rawProd))
      : rawProd || undefined;

    return {
      ...it,
      product: prodVal,
      productId: it.productId || (rawProd ? String(rawProd) : ""),
      name: it.name || it.title || this.selectedProduct || "GARVIKS Product",
      category: it.category || "Projectors & Screens",
      variant: it.variant || "Standard",
      image: it.image || "",
      price: unitPrice,
      unitPrice,
      quantity: qty,
      qty,
    };
  });

  if (normalizedItems.length > 0) {
    this.items = normalizedItems;
    this.orderItems = normalizedItems;
  }

  const computedQty =
    normalizedItems.length > 0
      ? normalizedItems.reduce((acc, item) => acc + item.quantity, 0)
      : Math.max(1, Number(this.totalQuantity ?? this.quantity ?? 1) || 1);

  this.quantity = computedQty;
  this.totalQuantity = computedQty;

  const computedSubtotal =
    normalizedItems.length > 0
      ? normalizedItems.reduce(
          (acc, item) => acc + item.quantity * item.price,
          0,
        )
      : Math.max(
          0,
          Number(
            this.itemsPrice ??
              this.totalPrice ??
              this.finalAmount ??
              0,
          ) || 0,
        );

  if (!this.itemsPrice) this.itemsPrice = computedSubtotal;
  const computedFinal = Math.max(
    0,
    Number(
      this.finalAmount ||
        this.totalPrice ||
        computedSubtotal - (Number(this.discountAmount) || 0) + (Number(this.shippingPrice) || 0),
    ) || 0,
  );
  this.totalPrice = computedFinal;
  this.finalAmount = computedFinal;

  if (!this.orderedAt) {
    this.orderedAt = this.createdAt || new Date();
  }
});

const Order = mongoose.model("Order", orderSchema);

export default Order;
