import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronRight, Tag, ShieldCheck, Trash2, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";

const CartDrawer = () => {
  const { cartItems, cartOpen, setCartOpen, removeFromCart, updateQuantity } =
    useCart();

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState("");

  const subtotal = cartItems.reduce((total, item) => {
    const price = Number(item.price || 0);
    const qty = Number(item.quantity || item.qty || 1);
    return total + price * qty;
  }, 0);

  const discountAmount = appliedCoupon === "VIVID10" ? subtotal * 0.1 : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code === "VIVID10") {
      setAppliedCoupon("VIVID10");
      setCouponError("");
    } else {
      setAppliedCoupon(null);
      setCouponError("Invalid code. Try VIVID10 for 10% off.");
    }
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          {/* OVERLAY */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-[9998] bg-black/60 backdrop-blur-xs"
          />

          {/* DRAWER */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 26, stiffness: 180 }}
            className="fixed top-0 right-0 z-[9999] flex h-screen w-full max-w-md flex-col bg-white shadow-2xl"
          >
            {/* DARK CINEMA HEADER */}
            <div className="border-b border-neutral-800 bg-[#141414] px-6 py-5 text-white">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-extrabold tracking-wide uppercase">
                    Your Cinema Cart ({cartItems.length})
                  </h2>
                  <p className="mt-0.5 text-[11px] text-amber-400">
                    Free DHL Express Shipping • Duty &amp; Tax Paid
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-neutral-700 text-neutral-300 transition hover:bg-neutral-800 hover:text-white"
                  aria-label="Close cart"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* CART ITEMS LIST */}
            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {cartItems.length > 0 ? (
                cartItems.map((item) => {
                  const productId = item.id ?? item._id ?? item.productId;
                  const detailsPath = productId ? `/product/${productId}` : "/shop";
                  const title = item.name || item.title || "Home Cinema Item";
                  const price = Number(item.price || 0);
                  const qty = Number(item.quantity || item.qty || 1);
                  const rawImage =
                    item.image ||
                    item.images?.[0]?.url ||
                    item.images?.[0] ||
                    "";
                  const resolvedImage =
                    (typeof getImageSrc === "function" &&
                      getImageSrc(rawImage)) ||
                    rawImage;

                  return (
                    <motion.div
                      key={`${productId}-${item.variant || "default"}`}
                      layout
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -16 }}
                      className="flex gap-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5"
                    >
                      {/* PRODUCT IMAGE -> FULL DETAILS */}
                      <Link
                        to={detailsPath}
                        onClick={() => setCartOpen(false)}
                        className="group shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-900"
                        title={`View full details for ${title}`}
                      >
                        <img
                          src={resolvedImage}
                          alt={title}
                          className="h-20 w-20 object-cover transition duration-300 group-hover:scale-105"
                        />
                      </Link>

                      {/* DETAILS */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={detailsPath}
                            onClick={() => setCartOpen(false)}
                            className="line-clamp-2 text-xs font-bold leading-snug text-neutral-950 transition hover:text-amber-600"
                          >
                            {title}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(productId)}
                            className="shrink-0 text-neutral-400 transition hover:text-red-600"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        {/* VARIANT / SCREEN SIZE PILL */}
                        {item.variant && (
                          <span className="mt-1 inline-block rounded border border-neutral-200 bg-white px-2 py-0.5 text-[10px] font-bold text-neutral-600">
                            Config: {item.variant}
                          </span>
                        )}

                        <div className="mt-1 flex items-center justify-between gap-2">
                          <p className="text-[11px] font-medium text-neutral-500">
                            ₹{price.toLocaleString("en-IN")} each
                          </p>
                          <Link
                            to={detailsPath}
                            onClick={() => setCartOpen(false)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 transition hover:text-amber-900"
                          >
                            <Eye className="h-3 w-3" />
                            <span>Full Details</span>
                          </Link>
                        </div>

                        {/* QUANTITY & ITEM SUBTOTAL */}
                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(productId, Math.max(1, qty - 1))
                            }
                            disabled={qty <= 1}
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-xs font-bold text-neutral-800 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            −
                          </button>
                          <span className="min-w-[1.5rem] text-center text-xs font-extrabold text-neutral-950">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(productId, qty + 1)}
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-neutral-300 bg-white text-xs font-bold text-neutral-800 transition hover:bg-neutral-100"
                          >
                            +
                          </button>

                          <span className="ml-auto text-xs font-extrabold text-neutral-950">
                            ₹{(price * qty).toLocaleString("en-IN")}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <p className="text-sm font-bold text-neutral-800">
                    Your cinema cart is empty
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-neutral-500">
                    Explore 4K triple-laser projectors, motorised floor-rising
                    ALR screens, and home theater bundles.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setCartOpen(false)}
                    className="mt-5 inline-flex items-center justify-center rounded-lg bg-[#141414] px-6 py-2.5 text-xs font-extrabold tracking-wide text-white transition hover:bg-black"
                  >
                    Explore Projectors &amp; Screens
                  </Link>
                </div>
              )}
            </div>

            {/* FOOTER: COUPON + SUBTOTAL + CHECKOUT */}
            {cartItems.length > 0 && (
              <div className="space-y-3.5 border-t border-neutral-200 bg-neutral-50 p-5">
                {/* PROMO CODE INPUT */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-neutral-400" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Promo code (e.g. VIVID10)"
                      className="w-full rounded-lg border border-neutral-300 bg-white py-2 pr-3 pl-8 text-xs font-medium uppercase outline-none focus:border-neutral-950"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-bold text-white transition hover:bg-black"
                  >
                    Apply
                  </button>
                </form>

                {couponError && (
                  <p className="text-[11px] font-medium text-red-600">
                    {couponError}
                  </p>
                )}

                {appliedCoupon && (
                  <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                    <span>Code {appliedCoupon} applied (10% OFF)</span>
                    <span>
                      −₹{Math.round(discountAmount).toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {/* SUBTOTAL & FINAL TOTAL */}
                <div className="space-y-1 border-t border-neutral-200 pt-3">
                  <div className="flex items-center justify-between text-xs text-neutral-500">
                    <span>Shipping &amp; Customs Duty</span>
                    <span className="font-bold text-emerald-600">FREE</span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-sm font-bold text-neutral-900">
                      Estimated Total
                    </span>
                    <span className="text-lg font-black text-neutral-950">
                      ₹{Math.round(finalTotal).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* CHECKOUT CTA */}
                <Link
                  to="/checkout"
                  onClick={() => setCartOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#f5c518] px-6 py-3 text-xs font-extrabold tracking-wide text-neutral-950 shadow-md transition hover:bg-amber-400 sm:text-sm"
                >
                  <span>Proceed to Checkout</span>
                  <ChevronRight className="h-4 w-4" />
                </Link>

                {/* VIEW CART LINK */}
                <Link
                  to="/cart"
                  onClick={() => setCartOpen(false)}
                  className="flex w-full items-center justify-center rounded-lg border border-neutral-300 bg-white px-6 py-2.5 text-xs font-bold text-neutral-900 transition hover:bg-neutral-100"
                >
                  View Full Cart
                </Link>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  <span>100% Insured Delivery &amp; Official Warranty</span>
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;