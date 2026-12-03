import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  Star,
  Eye,
  ClipboardCheck,
  X,
  Tag,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";
import API from "../api";

const DEFAULT_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80";

const isValidMongoId = (id) => /^[0-9a-fA-F]{24}$/.test(String(id || ""));

const createInquiryId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `INQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  }
  return `INQ-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
};

const saveInquiryLocally = (inquiryDoc) => {
  try {
    localStorage.setItem("lastOrder", JSON.stringify(inquiryDoc));
    const existingRaw = localStorage.getItem("orders");
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    const safeList = Array.isArray(existing) ? existing : [];
    const docId = String(inquiryDoc._id || inquiryDoc.id || "");
    const filtered = safeList.filter(
      (item) => String(item?._id || item?.id || "") !== docId,
    );
    localStorage.setItem("orders", JSON.stringify([inquiryDoc, ...filtered]));
  } catch {
    // Ignore storage errors
  }
};

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const ProductCard = ({ product }) => {
  const { wishlist = [], toggleWishlist } = useCart() || {};

  const productId = product._id || product.id;
  const title = product.name || product.title || "Garviks Projector / Screen";
  const price = Number(product.price || 0);
  const oldPrice = product.oldPrice ? Number(product.oldPrice) : null;

  const [orderOpen, setOrderOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [orderForm, setOrderForm] = useState({
    customerName: "",
    mobileNumber: "",
    email: "",
    deliveryAddress: "",
    selectedProduct: title,
    quantity: 1,
    couponCode: "",
    additionalRequirements: "",
  });

  const discountPercent =
    oldPrice && oldPrice > price
      ? Math.round(((oldPrice - price) / oldPrice) * 100)
      : null;

  const inWishlist =
    Array.isArray(wishlist) &&
    wishlist.some((item) =>
      typeof item === "object"
        ? (item._id || item.id) === productId
        : item === productId,
    );

  const rawImage =
    product.image || product.images?.[0]?.url || product.images?.[0] || "";
  const mappedImage =
    typeof getImageSrc === "function" ? getImageSrc(rawImage) : rawImage;
  const resolvedImage = mappedImage || rawImage || DEFAULT_FALLBACK_IMAGE;
  const fallbackSrc = product.fallbackImage || DEFAULT_FALLBACK_IMAGE;

  const specHighlights = product.specs
    ? Object.values(product.specs).slice(0, 2)
    : [];

  const handleToggleWishlist = (event) => {
    event.stopPropagation();
    event.preventDefault();
    if (typeof toggleWishlist === "function") {
      toggleWishlist(productId);
    }
  };

  const handleImageError = (event) => {
    const imgEl = event.currentTarget;
    if (imgEl.dataset.fallbackApplied) return;
    imgEl.dataset.fallbackApplied = "true";
    imgEl.src = fallbackSrc;
  };

  const handleOpenOrder = (event) => {
    event.stopPropagation();
    event.preventDefault();
    const user = readStoredUser();
    setSubmitted(false);
    setOrderForm({
      customerName: user?.name || user?.customerName || "",
      mobileNumber: user?.mobileNumber || user?.phone || "",
      email: user?.email || "",
      deliveryAddress: user?.address || "",
      selectedProduct: title,
      quantity: 1,
      couponCode: "",
      additionalRequirements: "",
    });
    setOrderOpen(true);
  };

  const handleOrderSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    const user = readStoredUser();
    const qty = Math.max(1, Number(orderForm.quantity) || 1);
    const productLabel = orderForm.selectedProduct.trim() || title;
    const totalAmount = price * qty;
    const orderedAt = new Date().toISOString();
    const cleanAddress = orderForm.deliveryAddress.trim();
    const cleanName = orderForm.customerName.trim();
    const cleanPhone = orderForm.mobileNumber.trim();
    const cleanEmail = orderForm.email.trim();
    const cleanCoupon = orderForm.couponCode.trim().toUpperCase();

    const normalizedItem = {
      ...(isValidMongoId(productId) ? { product: productId } : {}),
      productId,
      name: productLabel,
      category: product.category || "Projectors & Screens",
      variant: product.variant || "Standard",
      image: resolvedImage,
      quantity: qty,
      qty,
      unitPrice: price,
      price,
    };

    const payload = {
      user: user?._id || user?.id || undefined,
      customerName: cleanName,
      mobileNumber: cleanPhone,
      email: cleanEmail,
      deliveryAddress: cleanAddress,
      selectedProduct: productLabel,
      productId,
      category: product.category || "Projectors & Screens",
      variant: product.variant || "Standard",
      quantity: qty,
      totalQuantity: qty,
      unitPrice: price,
      itemsPrice: totalAmount,
      shippingPrice: 0,
      totalAmount,
      finalAmount: totalAmount,
      totalPrice: totalAmount,
      items: [normalizedItem],
      orderItems: [normalizedItem],
      shippingAddress: {
        fullName: cleanName,
        address: cleanAddress,
        city: "India",
        state: "India",
        postalCode: "000000",
        country: "India",
        phone: cleanPhone,
        email: cleanEmail,
      },
      couponCode: cleanCoupon,
      additionalRequirements: orderForm.additionalRequirements.trim(),
      paymentMethod: "Inquiry / Executive Follow-up",
      status: "new",
      orderedAt,
    };

    try {
      const { data } = await API.post("/orders", payload);
      const doc = data?.order || data || payload;
      const docId = doc?._id || doc?.id || createInquiryId();
      saveInquiryLocally({
        ...payload,
        ...(typeof doc === "object" ? doc : {}),
        _id: docId,
        id: docId,
        orderedAt: doc?.orderedAt || doc?.createdAt || orderedAt,
        createdAt: doc?.createdAt || orderedAt,
      });
    } catch (err) {
      console.warn("Order submission fallback:", err?.message);
      const fallbackId = createInquiryId();
      saveInquiryLocally({
        ...payload,
        _id: fallbackId,
        id: fallbackId,
        createdAt: orderedAt,
      });
    } finally {
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  return (
    <>
      <motion.article
        whileHover={{ y: -4 }}
        className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition duration-200 hover:border-blue-300 hover:shadow-md"
      >
        <div>
          {/* IMAGE CONTAINER */}
          <div className="relative mb-3.5 h-52 overflow-hidden rounded-lg border border-slate-100 bg-slate-50">
            <Link
              to={`/product/${productId}`}
              className="block h-full w-full"
              aria-label={`View details for ${title}`}
            >
              <img
                src={resolvedImage}
                alt={title}
                loading="eager"
                decoding="async"
                onError={handleImageError}
                className="h-full w-full object-contain p-2 transition duration-300 group-hover:scale-105"
              />
            </Link>

            {/* DISCOUNT BADGE */}
            {discountPercent && (
              <span className="absolute top-2.5 left-2.5 rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-white uppercase">
                SAVE {discountPercent}%
              </span>
            )}

            {/* WISHLIST BUTTON */}
            <button
              type="button"
              onClick={handleToggleWishlist}
              className={`absolute top-2.5 right-2.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-xs transition ${
                inWishlist
                  ? "bg-rose-600 text-white"
                  : "bg-white/95 text-slate-700 hover:bg-blue-600 hover:text-white"
              }`}
              aria-label={inWishlist ? "Remove from saved" : "Save item"}
            >
              <Heart className={`h-4 w-4 ${inWishlist ? "fill-current" : ""}`} />
            </button>
          </div>

          {/* GARVIKS OFFER & CATEGORY */}
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-bold tracking-wider text-blue-600 uppercase">
              {product.category || "Projectors"}
            </p>
            <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
              <Tag className="h-2.5 w-2.5" />
              Coupon Eligible
            </span>
          </div>

          {/* PRODUCT TITLE */}
          <Link to={`/product/${productId}`}>
            <h3 className="mt-1.5 line-clamp-2 text-sm font-bold leading-snug text-slate-900 transition group-hover:text-blue-600">
              {title}
            </h3>
          </Link>

          {/* PROJECTOR / SCREEN SPEC PILLS */}
          {specHighlights.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {specHighlights.map((spec, idx) => (
                <span
                  key={idx}
                  className="line-clamp-1 max-w-full rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                >
                  {String(spec)}
                </span>
              ))}
            </div>
          )}

          {/* STAR RATING */}
          <div className="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
            <div className="flex items-center gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`h-3.5 w-3.5 ${
                    i < Math.round(product.rating || 5)
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-300"
                  }`}
                />
              ))}
            </div>
            <span className="font-bold text-slate-800">
              {product.rating || "4.8"}
            </span>
            <span>({product.reviews || 20})</span>
          </div>

          {/* PRICE */}
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-base font-extrabold text-slate-900">
              ₹{price.toLocaleString("en-IN")}
            </span>

            {oldPrice && oldPrice > price && (
              <span className="text-xs font-medium text-slate-400 line-through">
                ₹{oldPrice.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>

        {/* ACTION BUTTONS: ORDER NOW + FULL DETAILS */}
        <div className="mt-4 flex flex-col gap-2">
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            onClick={handleOpenOrder}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
          >
            <ClipboardCheck className="h-4 w-4" />
            <span>Order Now</span>
          </motion.button>

          <Link
            to={`/product/${productId}`}
            className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Full Details</span>
          </Link>
        </div>
      </motion.article>

      {/* ORDER PLACEMENT MODAL (NO ONLINE PAYMENT GATEWAY) */}
      <AnimatePresence>
        {orderOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOrderOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                    GARVIKS Order Request
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                    Place Your Order
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderOpen(false)}
                  className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {submitted ? (
                <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                  <p className="text-sm font-bold text-emerald-900">
                    Thank you for your order! Our executive will get back to you
                    soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setOrderOpen(false)}
                    className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleOrderSubmit} className="mt-4 space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={orderForm.customerName}
                      onChange={(e) =>
                        setOrderForm({
                          ...orderForm,
                          customerName: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        value={orderForm.mobileNumber}
                        onChange={(e) =>
                          setOrderForm({
                            ...orderForm,
                            mobileNumber: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                        placeholder="10-digit mobile number"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={orderForm.email}
                        onChange={(e) =>
                          setOrderForm({ ...orderForm, email: e.target.value })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                        placeholder="you@example.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Selected Product *
                    </label>
                    <input
                      type="text"
                      required
                      value={orderForm.selectedProduct}
                      onChange={(e) =>
                        setOrderForm({
                          ...orderForm,
                          selectedProduct: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Quantity *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        value={orderForm.quantity}
                        onChange={(e) =>
                          setOrderForm({
                            ...orderForm,
                            quantity: e.target.value,
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Coupon Code (Optional)
                      </label>
                      <input
                        type="text"
                        value={orderForm.couponCode}
                        onChange={(e) =>
                          setOrderForm({
                            ...orderForm,
                            couponCode: e.target.value.toUpperCase(),
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 uppercase"
                        placeholder="e.g. GARVIKS10"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Delivery Address *
                    </label>
                    <textarea
                      rows="2"
                      required
                      value={orderForm.deliveryAddress}
                      onChange={(e) =>
                        setOrderForm({
                          ...orderForm,
                          deliveryAddress: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      placeholder="Complete delivery address with PIN code"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Additional Requirements
                    </label>
                    <textarea
                      rows="2"
                      value={orderForm.additionalRequirements}
                      onChange={(e) =>
                        setOrderForm({
                          ...orderForm,
                          additionalRequirements: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                      placeholder="Preferred screen size, mounting type, GST invoice, etc."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
                  >
                    {submitting ? "Submitting..." : "Submit Order"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ProductCard;
