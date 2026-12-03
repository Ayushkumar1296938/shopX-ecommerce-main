import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  Star,
  ClipboardCheck,
  X,
  Tag,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";
import * as productsModule from "../data/products";
import * as productCacheModule from "../utils/productCache";
import API from "../api";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80";

const GARVIKS_CONTACT = {
  brand: "GARVIKS",
  person: "Rahul Gupta",
  email: "garviks@gmail.com",
  phone: "89296 83949",
  address: "Bholanath Nagar, Shahdara, Delhi",
};

const createInquiryId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `INQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  }
  return `INQ-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
};

const persistInquiryLocally = (inquiryDoc) => {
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

const matchesProductId = (item, targetId) => {
  if (!item || typeof item !== "object") return false;
  const candidates = [item.id, item._id, item.productId, item.slug]
    .filter(Boolean)
    .map(String);
  return candidates.includes(String(targetId));
};

const findInLocalSources = (productId, cartItems = []) => {
  const targetId = String(productId);

  const fromCart = cartItems.find((item) => matchesProductId(item, targetId));
  if (fromCart) return fromCart;

  const cacheCandidates = [
    productCacheModule.default,
    productCacheModule.products,
    productCacheModule.productCache,
  ];
  for (const candidate of cacheCandidates) {
    if (typeof candidate === "function") {
      const found = candidate(productId);
      if (found && typeof found === "object") return found;
    } else if (Array.isArray(candidate)) {
      const found = candidate.find((item) => matchesProductId(item, targetId));
      if (found) return found;
    } else if (
      candidate &&
      typeof candidate === "object" &&
      candidate[targetId]
    ) {
      return candidate[targetId];
    }
  }

  const listCandidates = [
    productsModule.default,
    productsModule.products,
    productsModule.PRODUCTS,
  ];
  for (const list of listCandidates) {
    if (Array.isArray(list)) {
      const found = list.find((item) => matchesProductId(item, targetId));
      if (found) return found;
    }
  }

  return null;
};

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
};

const ProductDetails = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const {
    cartItems = [],
    toggleWishlist,
    wishlist = [],
  } = useCart() || {};

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [orderOpen, setOrderOpen] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [couponStatus, setCouponStatus] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [orderForm, setOrderForm] = useState({
    customerName: "",
    mobileNumber: "",
    email: "",
    deliveryAddress: "",
    selectedProduct: "",
    quantity: 1,
    couponCode: "",
    additionalRequirements: "",
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    let active = true;

    queueMicrotask(() => {
      if (!active) return;
      setOrderOpen(false);
      setOrderSubmitted(false);
      setOrderError("");
      setCouponStatus(null);
    });

    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    let active = true;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data } = await API.get(`/products/${productId}`);
        const resolvedProduct = data?.product || data;

        if (
          resolvedProduct &&
          (resolvedProduct._id || resolvedProduct.id || resolvedProduct.name)
        ) {
          if (active) setProduct(resolvedProduct);
          return;
        }

        const localMatch = findInLocalSources(productId, cartItems);
        if (localMatch) {
          if (active) setProduct(localMatch);
          return;
        }

        if (active) setError("Product not found.");
      } catch (err) {
        const localMatch = findInLocalSources(productId, cartItems);
        if (localMatch) {
          if (active) {
            setProduct(localMatch);
            setError(null);
          }
        } else if (active) {
          setError(err.response?.data?.message || "Failed to load product");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (productId) {
      fetchProduct();
    }

    return () => {
      active = false;
    };
  }, [productId, cartItems]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1300px] px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xs">
          <p className="text-base font-bold text-slate-900">
            Loading product details...
          </p>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-[1300px] px-4 py-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-2xs">
          <p className="text-base font-bold text-red-600">
            {error || "Product not found."}
          </p>
          <button
            type="button"
            onClick={() => navigate("/shop")}
            className="mt-5 inline-flex rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  const resolvedId = product._id || product.id || productId;
  const title = product.name || product.title || "Garviks Product";
  const unitPrice = Number(product.price || 0);
  const stockCount = Number(product.countInStock ?? product.stock ?? 10);
  const inWishlist =
    Array.isArray(wishlist) &&
    wishlist.some((w) =>
      typeof w === "object"
        ? (w._id || w.id) === resolvedId
        : w === resolvedId,
    );

  const rawImage =
    product.image || product.images?.[0]?.url || product.images?.[0] || "";
  const resolvedImage =
    (typeof getImageSrc === "function" && getImageSrc(rawImage)) ||
    rawImage ||
    product.fallbackImage ||
    FALLBACK_IMAGE;

  const openOrderForm = () => {
    const user = readStoredUser();
    setOrderSubmitted(false);
    setOrderError("");
    setCouponStatus(null);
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

  const handleApplyCoupon = async () => {
    const code = orderForm.couponCode.trim().toUpperCase();
    if (!code) {
      setCouponStatus({
        valid: false,
        message: "Enter a coupon code first.",
      });
      return;
    }

    setApplyingCoupon(true);
    try {
      const { data } = await API.post("/coupons/validate", {
        code,
        subtotal: unitPrice * (Number(orderForm.quantity) || 1),
      });
      setCouponStatus({
        valid: true,
        message:
          data?.message ||
          `Coupon ${code} applied${
            data?.discountPercent ? ` (${data.discountPercent}% off)` : ""
          }.`,
      });
    } catch (err) {
      setCouponStatus({
        valid: false,
        message:
          err.response?.data?.message ||
          `Coupon "${code}" will be verified by our executive during order confirmation.`,
      });
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setSubmittingOrder(true);
    setOrderError("");

    const user = readStoredUser();
    const qty = Math.max(1, Number(orderForm.quantity) || 1);
    const productLabel = orderForm.selectedProduct.trim() || title;
    const totalAmount = unitPrice * qty;
    const orderedAt = new Date().toISOString();

    const normalizedItem = {
      productId: resolvedId,
      name: productLabel,
      category: product.category || "Projectors & Screens",
      variant: product.variant || "Standard",
      image: product.image || "",
      quantity: qty,
      qty,
      unitPrice,
      price: unitPrice,
    };

    const payload = {
      user: user?._id || user?.id || undefined,
      customerName: orderForm.customerName.trim(),
      mobileNumber: orderForm.mobileNumber.trim(),
      email: orderForm.email.trim(),
      deliveryAddress: orderForm.deliveryAddress.trim(),
      selectedProduct: productLabel,
      productId: resolvedId,
      category: product.category || "Projectors & Screens",
      variant: product.variant || "Standard",
      quantity: qty,
      totalQuantity: qty,
      unitPrice,
      itemsPrice: totalAmount,
      shippingPrice: 0,
      totalAmount,
      finalAmount: totalAmount,
      totalPrice: totalAmount,
      items: [normalizedItem],
      orderItems: [normalizedItem],
      couponCode: orderForm.couponCode.trim().toUpperCase(),
      additionalRequirements: orderForm.additionalRequirements.trim(),
      paymentMethod: "Inquiry / Executive Follow-up",
      status: "new",
      orderedAt,
    };

    try {
      const { data } = await API.post("/orders", payload);
      const doc = data?.order || data || payload;
      const docId = doc?._id || doc?.id || createInquiryId();
      persistInquiryLocally({
        ...payload,
        ...(typeof doc === "object" ? doc : {}),
        _id: docId,
        id: docId,
        orderedAt: doc?.orderedAt || doc?.createdAt || orderedAt,
        createdAt: doc?.createdAt || orderedAt,
      });
      setOrderSubmitted(true);
    } catch (err) {
      setOrderError(
        err.response?.data?.message ||
          "Failed to submit order inquiry. Please try again.",
      );
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1300px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        {/* MAIN PRODUCT DETAILS */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs sm:p-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 transition hover:text-blue-600"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>

          <div className="mt-6 grid gap-6 md:grid-cols-[0.85fr_1fr]">
            <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-6">
              <img
                src={resolvedImage}
                alt={title}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = product.fallbackImage || FALLBACK_IMAGE;
                }}
                className="max-h-72 w-full rounded-lg object-contain"
              />
            </div>

            <div className="space-y-5">
              <div>
                <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
                  {product.category || "Projectors"}
                </p>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                  {title}
                </h1>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  <span className="font-bold text-slate-900">
                    {product.rating || "4.9"}
                  </span>
                  <span>
                    ({product.numReviews ?? product.reviews ?? 24} reviews)
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-baseline justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Price
                    </p>
                    <p className="mt-0.5 text-2xl font-black text-slate-900">
                      ₹{unitPrice.toLocaleString("en-IN")}
                    </p>
                  </div>
                  {product.oldPrice && Number(product.oldPrice) > unitPrice && (
                    <p className="text-xs text-slate-400 line-through">
                      ₹{Number(product.oldPrice).toLocaleString("en-IN")}
                    </p>
                  )}
                </div>
              </div>

              <p className="text-xs leading-6 text-slate-600 sm:text-sm">
                {product.description ||
                  "Quality projection equipment from Garviks designed for reliable performance, sharp visuals, and easy setup."}
              </p>

              {product.specs && typeof product.specs === "object" && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                  <p className="mb-2 font-bold text-slate-900">
                    Specifications
                  </p>
                  <dl className="space-y-1.5">
                    {Object.entries(product.specs).map(([key, val]) => (
                      <div key={key} className="flex justify-between gap-3">
                        <dt className="font-medium capitalize text-slate-500">
                          {key}
                        </dt>
                        <dd className="font-semibold text-slate-900">
                          {String(val)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {stockCount > 0 ? (
                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                  <button
                    type="button"
                    onClick={openOrderForm}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-blue-700 sm:text-sm"
                  >
                    <ClipboardCheck className="h-4 w-4" />
                    <span>Order Now</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist?.(resolvedId)}
                    className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-xs font-bold transition sm:text-sm ${
                      inWishlist
                        ? "border-rose-300 bg-rose-50 text-rose-700"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <Heart
                      className={`h-4 w-4 ${inWishlist ? "fill-current" : ""}`}
                    />
                    <span>{inWishlist ? "Saved" : "Save"}</span>
                  </button>
                </div>
              ) : (
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <p className="text-xs font-bold text-red-700">
                    Currently Out of Stock
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* SIDEBAR: PRODUCT SUMMARY & GARVIKS CONTACT */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
            <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
              Product Information
            </p>
            <dl className="mt-4 space-y-2.5 text-xs text-slate-700">
              <div className="flex justify-between gap-2">
                <dt className="font-medium text-slate-500">Category</dt>
                <dd className="font-bold text-slate-900">
                  {product.category || "Projectors"}
                </dd>
              </div>
              {product.brand && (
                <div className="flex justify-between gap-2">
                  <dt className="font-medium text-slate-500">Brand</dt>
                  <dd className="font-bold text-slate-900">{product.brand}</dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt className="font-medium text-slate-500">Availability</dt>
                <dd className="font-bold text-slate-900">
                  {stockCount > 0 ? `${stockCount} in stock` : "Out of Stock"}
                </dd>
              </div>
            </dl>

            <ul className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <li>• Direct order inquiry — no online payment required</li>
              <li>• Coupon codes supported during order submission</li>
              <li>• Assistance for size &amp; model selection</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-2xs">
            <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
              {GARVIKS_CONTACT.brand} Support
            </p>
            <p className="mt-2 text-xs font-bold text-slate-900">
              Contact Person: {GARVIKS_CONTACT.person}
            </p>

            <div className="mt-3 space-y-2 text-xs text-slate-700">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-blue-600" />
                <a
                  href={`mailto:${GARVIKS_CONTACT.email}`}
                  className="hover:underline"
                >
                  {GARVIKS_CONTACT.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-blue-600" />
                <a
                  href={`tel:${GARVIKS_CONTACT.phone.replace(/\s+/g, "")}`}
                  className="font-semibold hover:underline"
                >
                  {GARVIKS_CONTACT.phone}
                </a>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                <span>{GARVIKS_CONTACT.address}</span>
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* ORDER PLACEMENT MODAL (WITH COUPON CODE & NO PAYMENT GATEWAY) */}
      {orderOpen && (
        <div
          onClick={() => setOrderOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-blue-600 uppercase">
                  {GARVIKS_CONTACT.brand} Order Form
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-slate-900">
                  Place Order
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOrderOpen(false)}
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {orderSubmitted ? (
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
                  Close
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
                    placeholder="Enter customer name"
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
                      max={stockCount > 0 ? stockCount : undefined}
                      required
                      value={orderForm.quantity}
                      onChange={(e) =>
                        setOrderForm({ ...orderForm, quantity: e.target.value })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Coupon Code
                    </label>
                    <div className="mt-1 flex gap-1.5">
                      <input
                        type="text"
                        value={orderForm.couponCode}
                        onChange={(e) =>
                          setOrderForm({
                            ...orderForm,
                            couponCode: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 uppercase"
                        placeholder="COUPON"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        disabled={applyingCoupon}
                        className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
                      >
                        <Tag className="h-3.5 w-3.5" />
                        <span>{applyingCoupon ? "..." : "Apply"}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {couponStatus && (
                  <p
                    className={`text-xs font-semibold ${
                      couponStatus.valid ? "text-emerald-700" : "text-slate-600"
                    }`}
                  >
                    {couponStatus.message}
                  </p>
                )}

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
                    placeholder="Enter complete delivery address"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Additional Requirements (if any)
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
                    placeholder="Screen size, mounting bracket, delivery notes..."
                  />
                </div>

                {orderError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {orderError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submittingOrder}
                  className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {submittingOrder ? "Submitting..." : "Submit Order"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetails;
