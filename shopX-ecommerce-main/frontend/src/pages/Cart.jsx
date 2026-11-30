import { useEffect } from "react";
import { Trash2, Eye } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, clearCart, removeFromCart, updateQuantity } = useCart();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const total = cartItems.reduce((sum, item) => {
    const price = Number(item.price || 0);
    const qty = Number(item.quantity || item.qty || 1);
    return sum + price * qty;
  }, 0);

  return (
    <section className="space-y-8 pt-2 overflow-x-hidden">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-orange-600">
            Cart
          </p>

          <h1 className="mt-1 text-4xl font-black text-slate-950">
            Your shopping bag
          </h1>
        </div>

        <div className="text-sm text-slate-500">
          {cartItems.length} item{cartItems.length !== 1 && "s"} added
        </div>
      </div>

      {cartItems.length === 0 ? (
        <div className="rounded-[2rem] bg-white p-10 text-center shadow-soft">
          <p className="text-lg font-semibold text-slate-950">
            Your cart is empty.
          </p>

          <p className="mt-3 text-sm text-slate-500">
            Browse products and add items to your cart.
          </p>

          <Link
            to="/shop"
            className="mt-6 inline-flex rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Explore Shop
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="space-y-4">
            {cartItems.map((item) => {
              const productId = item.id ?? item._id ?? item.productId;
              const detailsPath = productId ? `/product/${productId}` : "/shop";
              const title = item.name || item.title || "Product";
              const price = Number(item.price || 0);
              const qty = Number(item.quantity || item.qty || 1);
              const rawImage =
                item.image ||
                item.images?.[0]?.url ||
                item.images?.[0] ||
                "";
              const resolvedImage = getImageSrc(rawImage) || rawImage;

              return (
                <div
                  key={`${productId}-${item.variant || "default"}`}
                  className="rounded-[2rem] bg-white p-5 shadow-soft"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <Link
                        to={detailsPath}
                        className="group shrink-0 overflow-hidden rounded-[1.75rem]"
                        title={`View full details for ${title}`}
                      >
                        <img
                          src={resolvedImage}
                          alt={title}
                          className="h-24 w-24 rounded-[1.75rem] object-cover transition duration-300 group-hover:scale-105"
                        />
                      </Link>

                      <div>
                        <Link
                          to={detailsPath}
                          className="text-lg font-semibold text-slate-950 transition hover:text-orange-600"
                        >
                          {title}
                        </Link>

                        {item.category && (
                          <p className="mt-1 text-sm text-slate-500">
                            {item.category}
                          </p>
                        )}

                        {item.variant && (
                          <p className="mt-1 text-xs font-medium text-slate-500">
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
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        -
                      </button>

                      <span className="min-w-[2rem] text-center text-sm font-semibold text-slate-950">
                        {qty}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateQuantity(productId, qty + 1)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:border-slate-300"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5 text-sm text-slate-500">
                    <p className="font-semibold text-slate-950">
                      ₹{(price * qty).toFixed(2)}
                    </p>

                    <div className="flex items-center gap-2.5">
                      <Link
                        to={detailsPath}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-slate-700 transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700"
                      >
                        <Eye className="h-4 w-4" />
                        Full Details
                      </Link>

                      <button
                        type="button"
                        onClick={() => removeFromCart(productId)}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-slate-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="space-y-4 rounded-[2rem] bg-white p-6 shadow-soft lg:sticky lg:top-24 lg:self-start">
            <p className="text-sm uppercase tracking-[0.3em] text-orange-600">
              Order summary
            </p>

            <div className="space-y-3 text-sm text-slate-600">
              <div className="flex items-center justify-between">
                <span>Subtotal</span>
                <span>₹{total.toFixed(2)}</span>
              </div>

              <div className="flex items-center justify-between">
                <span>Shipping</span>
                <span>₹9.99</span>
              </div>

              <div className="flex items-center justify-between font-semibold text-slate-950">
                <span>Total</span>
                <span>₹{(total + 9.99).toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={clearCart}
              className="w-full rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Clear cart
            </button>

            <button
              type="button"
              onClick={() => navigate("/checkout")}
              className="w-full rounded-full bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-500"
            >
              Checkout now
            </button>
          </aside>
        </div>
      )}
    </section>
  );
};

export default Cart;