import { useEffect, useState } from "react";
import { Trash2, Eye, Send, CheckCircle2, Tag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";
import API from "../api";

const createInquiryFallbackId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `INQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  }
  return `INQ-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
};

const saveOrderLocally = (orderDoc) => {
  try {
    localStorage.setItem("lastOrder", JSON.stringify(orderDoc));
    const existingRaw = localStorage.getItem("orders");
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    const safeList = Array.isArray(existing) ? existing : [];
    const docId = String(orderDoc._id || orderDoc.id || "");
    const filtered = safeList.filter(
      (item) => String(item?._id || item?.id || "") !== docId,
    );
    localStorage.setItem("orders", JSON.stringify([orderDoc, ...filtered]));
  } catch {
    // Ignore storage errors
  }
};

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart, removeFromCart, updateQuantity } = useCart();

  const storedUser = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();

  const [customerName, setCustomerName] = useState(
    storedUser?.name || storedUser?.customerName || "",
  );
  const [mobileNumber, setMobileNumber] = useState(
    storedUser?.mobileNumber || storedUser?.phone || "",
  );
  const [email, setEmail] = useState(storedUser?.email || "");
  const [deliveryAddress, setDeliveryAddress] = useState(
    storedUser?.address || "",
  );
  const [couponCode, setCouponCode] = useState("");
  const [additionalRequirements, setAdditionalRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const totalUnits = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity || item.qty || 1) || 1),
    0,
  );

  const subtotal = cartItems.reduce((sum, item) => {
    const price = Number(item.price || 0);
    const qty = Number(item.quantity || item.qty || 1) || 1;
    return sum + price * qty;
  }, 0);

  const handleSubmitCartInquiry = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!customerName.trim() || !mobileNumber.trim() || !deliveryAddress.trim()) {
      setErrorMsg("Please enter your name, mobile number, and delivery address.");
      return;
    }

    if (cartItems.length === 0) {
      setErrorMsg("Please add at least one product before submitting.");
      return;
    }

    setSubmitting(true);

    const orderedAt = new Date().toISOString();
    const normalizedItems = cartItems.map((item) => {
      const productId = item.id ?? item._id ?? item.productId;
      const qty = Number(item.quantity || item.qty || 1) || 1;
      const unitPrice = Number(item.price || 0);
      return {
        productId,
        name: item.name || item.title || "GARVIKS Product",
        category: item.category || "Projectors & Screens",
        variant: item.variant || "Standard",
        image: item.image || "",
        quantity: qty,
        qty,
        unitPrice,
        price: unitPrice,
      };
    });

    const selectedProductSummary = normalizedItems
      .map((it) => `${it.name} (x${it.quantity})`)
      .join(", ");

    const payload = {
      user: storedUser?._id || storedUser?.id || undefined,
      customerName: customerName.trim(),
      mobileNumber: mobileNumber.trim(),
      email: email.trim(),
      deliveryAddress: deliveryAddress.trim(),
      selectedProduct: selectedProductSummary,
      items: normalizedItems,
      orderItems: normalizedItems,
      quantity: totalUnits,
      totalQuantity: totalUnits,
      itemsPrice: subtotal,
      shippingPrice: 0,
      totalAmount: subtotal,
      finalAmount: subtotal,
      totalPrice: subtotal,
      couponCode: couponCode.trim().toUpperCase(),
      additionalRequirements: additionalRequirements.trim(),
      paymentMethod: "Inquiry / Executive Follow-up",
      status: "new",
      orderedAt,
    };

    try {
      const { data } = await API.post("/orders", payload);
      const doc = data?.order || data || payload;
      const orderId = doc?._id || doc?.id || createInquiryFallbackId();
      const finalDoc = {
        ...payload,
        ...(typeof doc === "object" ? doc : {}),
        _id: orderId,
        id: orderId,
        orderedAt: doc?.orderedAt || doc?.createdAt || orderedAt,
        createdAt: doc?.createdAt || orderedAt,
      };
      saveOrderLocally(finalDoc);
      setSubmittedOrder(finalDoc);
      clearCart();
    } catch (err) {
      setErrorMsg(
        err.response?.data?.message ||
          "Could not submit order inquiry. Please check your connection and try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedOrder) {
    return (
      <section className="mx-auto my-10 max-w-2xl rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-2xs">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <p className="mt-3 text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
          GARVIKS Order Inquiry Submitted
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Thank you, {submittedOrder.customerName}!
        </h1>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
          Your order inquiry for{" "}
          <span className="font-bold text-slate-900">
            {submittedOrder.totalQuantity || totalUnits} unit(s)
          </span>{" "}
          has been logged with exact timestamp and details. Our team will contact
          you on{" "}
          <span className="font-bold text-slate-900">
            {submittedOrder.mobileNumber}
          </span>{" "}
          shortly.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to="/shop"
            className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
          >
            Continue Browsing
          </Link>
          <Link
            to="/orders"
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
          >
            View My Orders
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto my-6 max-w-[1380px] space-y-8 overflow-x-hidden px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.22em] text-blue-600 uppercase">
            GARVIKS Cart &amp; Inquiry
          </p>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            Selected Projectors &amp; Screens
          </h1>
        </div>

        <div className="text-xs font-semibold text-slate-600 sm:text-sm">
          {cartItems.length} item{cartItems.length !== 1 && "s"} ({totalUnits}{" "}
          total unit{totalUnits !== 1 && "s"})
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <p className="text-lg font-extrabold text-slate-900">
            Your selection list is empty.
          </p>
          <p className="mt-2 text-xs text-slate-500 sm:text-sm">
            Browse GARVIKS projectors and projection screens to add items.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-lg bg-blue-600 px-6 py-3 text-xs font-bold text-white transition hover:bg-blue-700 sm:text-sm"
          >
            Explore Catalog
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
          {/* LEFT: CART ITEMS */}
          <div className="space-y-4">
            {cartItems.map((item) => {
              const productId = item.id ?? item._id ?? item.productId;
              const detailsPath = productId ? `/product/${productId}` : "/shop";
              const title = item.name || item.title || "Product";
              const price = Number(item.price || 0);
              const qty = Number(item.quantity || item.qty || 1) || 1;
              const rawImage =
                item.image ||
                item.images?.[0]?.url ||
                item.images?.[0] ||
                "";
              const resolvedImage = getImageSrc(rawImage) || rawImage;

              return (
                <div
                  key={`${productId}-${item.variant || "default"}`}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <Link
                        to={detailsPath}
                        className="group shrink-0 overflow-hidden rounded-xl border border-slate-200"
                        title={`View full details for ${title}`}
                      >
                        <img
                          src={resolvedImage}
                          alt={title}
                          className="h-24 w-24 object-cover transition duration-300 group-hover:scale-105"
                        />
                      </Link>

                      <div>
                        <Link
                          to={detailsPath}
                          className="text-base font-extrabold text-slate-900 transition hover:text-blue-600 sm:text-lg"
                        >
                          {title}
                        </Link>

                        {item.category && (
                          <p className="mt-1 text-xs font-semibold text-blue-600">
                            {item.category}
                          </p>
                        )}

                        {item.variant && (
                          <p className="mt-1 text-xs text-slate-500">
                            Config: {item.variant}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => updateQuantity(productId, qty - 1)}
                        disabled={qty <= 1}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white font-bold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        -
                      </button>

                      <span className="min-w-[2rem] text-center text-sm font-extrabold text-slate-900">
                        {qty}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateQuantity(productId, qty + 1)}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white font-bold text-slate-700 transition hover:bg-slate-50"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-xs sm:text-sm">
                    <p className="font-extrabold text-slate-900">
                      ₹{(price * qty).toLocaleString("en-IN")}
                    </p>

                    <div className="flex items-center gap-2.5">
                      <Link
                        to={detailsPath}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Full Details
                      </Link>

                      <button
                        type="button"
                        onClick={() => removeFromCart(productId)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT: DIRECT ORDER INQUIRY FORM + SUMMARY */}
          <aside className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs lg:sticky lg:top-24 lg:self-start">
            <p className="text-xs font-bold tracking-[0.2em] text-blue-600 uppercase">
              Direct Order Inquiry
            </p>

            <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Total Quantity</span>
                <span className="font-bold text-slate-900">
                  {totalUnits} unit{totalUnits !== 1 && "s"}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Delivery</span>
                <span className="font-semibold text-emerald-700">
                  Confirmed on call
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-slate-200 pt-2 font-extrabold text-slate-900">
                <span>Estimated Total</span>
                <span className="text-blue-600">
                  ₹{subtotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <form onSubmit={handleSubmitCartInquiry} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your name"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Delivery / Installation Address *
                </label>
                <textarea
                  rows="2"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House/Office, Area, City, Pincode"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="flex items-center gap-1 text-xs font-bold text-slate-700">
                  <Tag className="h-3.5 w-3.5 text-blue-600" />
                  <span>Coupon Code (Optional)</span>
                </label>
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="e.g. GARVIKS15"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-900 uppercase outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">
                  Notes / Screen Size / Mount Requirement
                </label>
                <input
                  type="text"
                  value={additionalRequirements}
                  onChange={(e) => setAdditionalRequirements(e.target.value)}
                  placeholder="Any specific room size or delivery note..."
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              {errorMsg && (
                <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-60 sm:text-sm"
              >
                <Send className="h-4 w-4" />
                <span>
                  {submitting ? "Submitting Inquiry..." : "Submit Order Inquiry"}
                </span>
              </button>
            </form>

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={clearCart}
                className="w-1/2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-50"
              >
                Clear List
              </button>

              <button
                type="button"
                onClick={() => navigate("/checkout")}
                className="w-1/2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
              >
                Full Checkout
              </button>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
};

export default Cart;
