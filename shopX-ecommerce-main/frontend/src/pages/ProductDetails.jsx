import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Heart,
  ShoppingCart,
  Star,
  CheckCircle2,
  X,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";
import * as productsModule from "../data/products";
import * as productCacheModule from "../utils/productCache";
import API from "../api";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80";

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
    } else if (candidate && typeof candidate === "object" && candidate[targetId]) {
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

const ProductDetails = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const {
    addToCart,
    cartItems = [],
    toggleWishlist,
    wishlist = [],
    setCartOpen,
  } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setQuantity(1);
    setJustAdded(false);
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
          console.error("Error fetching product:", err);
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
      <div className="rounded-[2rem] bg-white p-8 text-center shadow-soft">
        <p className="text-lg font-semibold text-slate-950">
          Loading product...
        </p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="rounded-[2rem] bg-white p-8 shadow-soft">
        <p className="text-lg font-semibold text-red-600">
          {error || "Product not found."}
        </p>
        <button
          type="button"
          onClick={() => navigate("/shop")}
          className="mt-6 inline-flex rounded-full bg-slate-950 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Back to shop
        </button>
      </div>
    );
  }

  const resolvedId = product._id || product.id || productId;
  const stockCount = Number(product.countInStock ?? product.stock ?? 10);
  const inWishlist = wishlist.includes(resolvedId);
  const rawImage =
    product.image || product.images?.[0]?.url || product.images?.[0] || "";
  const resolvedImage =
    (typeof getImageSrc === "function" && getImageSrc(rawImage)) ||
    rawImage ||
    product.fallbackImage ||
    FALLBACK_IMAGE;

  const handleAddToCartWithDetails = () => {
    const fullProductPayload = {
      ...product,
      id: resolvedId,
      _id: product._id || resolvedId,
      name: product.name || product.title || "Product",
      price: Number(product.price || 0),
      image: rawImage || product.fallbackImage || FALLBACK_IMAGE,
      description: product.description || "",
      category: product.category || "Uncategorized",
      countInStock: stockCount,
    };

    addToCart(fullProductPayload, quantity, { openDrawer: true });
    setJustAdded(true);
  };

  return (
    <div className="space-y-6">
      {justAdded && (
        <div className="flex flex-col justify-between gap-4 rounded-[2rem] border border-emerald-200 bg-emerald-50/90 p-5 shadow-soft sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Added {quantity} × {product.name} to cart
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                Category: {product.category || "Uncategorized"} • Price: ₹
                {Number(product.price || 0).toLocaleString("en-IN")} •{" "}
                {stockCount > 0 ? `${stockCount} in stock` : "Check availability"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setCartOpen?.(true)}
              className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Open Cart Drawer
            </button>
            <Link
              to="/cart"
              className="rounded-full border border-emerald-300 bg-white px-4 py-2 text-xs font-semibold text-emerald-900 transition hover:bg-emerald-100"
            >
              Go to Cart
            </Link>
            <button
              type="button"
              onClick={() => setJustAdded(false)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-emerald-700 transition hover:bg-emerald-100"
              aria-label="Dismiss added notice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[2rem] bg-white p-6 shadow-soft sm:p-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-slate-950"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to shop
          </button>

          <div className="mt-8 grid gap-6 lg:grid-cols-[0.75fr_1fr]">
            <div className="rounded-[2rem] bg-slate-100 p-6">
              <img
                src={resolvedImage}
                alt={product.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = product.fallbackImage || FALLBACK_IMAGE;
                }}
                className="h-full w-full rounded-[2rem] object-cover"
              />
            </div>

            <div className="space-y-6">
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-orange-600">
                  {product.category || "Uncategorized"}
                </p>
                <h2 className="mt-4 text-4xl font-black text-slate-950">
                  {product.name}
                </h2>
                <div className="mt-4 flex items-center gap-3 text-sm text-slate-500">
                  <Star className="h-4 w-4 text-orange-500" />
                  <span className="font-semibold text-slate-900">
                    {product.rating || 0}
                  </span>
                  <span>
                    ({product.numReviews ?? product.reviews ?? 0} reviews)
                  </span>
                </div>
              </div>

              <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500">Price</p>
                    <p className="mt-1 text-3xl font-bold text-slate-950">
                      ₹{Number(product.price || 0).toLocaleString("en-IN")}
                    </p>
                  </div>
                  {product.oldPrice && (
                    <p className="text-sm text-slate-400 line-through">
                      ₹{Number(product.oldPrice || 0).toLocaleString("en-IN")}
                    </p>
                  )}
                </div>
              </div>

              <p className="text-sm leading-7 text-slate-600">
                {product.description ||
                  "Crafted for the modern shopper, this premium product combines beautiful design with exceptional performance."}
              </p>

              {stockCount > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Quantity
                    </span>
                    <div className="inline-flex items-center rounded-full border border-slate-200 bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((prev) => Math.max(1, prev - 1))
                        }
                        disabled={quantity <= 1}
                        className="h-9 w-9 text-sm font-bold text-slate-700 disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="min-w-[2rem] text-center text-sm font-bold text-slate-950">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((prev) => Math.min(stockCount, prev + 1))
                        }
                        disabled={quantity >= stockCount}
                        className="h-9 w-9 text-sm font-bold text-slate-700 disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-4 sm:flex-row">
                    <button
                      type="button"
                      onClick={handleAddToCartWithDetails}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-slate-950 px-6 py-4 text-sm font-semibold text-white transition hover:bg-slate-800"
                    >
                      <ShoppingCart className="h-5 w-5" />
                      Add to cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist?.(resolvedId)}
                      className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-6 py-4 text-sm font-semibold transition ${
                        inWishlist
                          ? "border-orange-500 bg-orange-50 text-orange-700"
                          : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <Heart className="h-5 w-5" />
                      {inWishlist ? "In Wishlist" : "Add to wishlist"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-[1.5rem] border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-semibold text-red-700">
                    Out of Stock
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className="space-y-6">
          <div className="rounded-[2rem] bg-white p-6 shadow-soft">
            <p className="text-sm uppercase tracking-[0.3em] text-orange-600">
              Full Product Details
            </p>
            <dl className="mt-5 space-y-3 text-sm text-slate-600">
              <div className="flex justify-between gap-2">
                <dt className="font-medium text-slate-500">Product ID</dt>
                <dd className="truncate font-mono text-xs text-slate-900">
                  {resolvedId}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-medium text-slate-500">Category</dt>
                <dd className="font-semibold text-slate-900">
                  {product.category || "Uncategorized"}
                </dd>
              </div>
              {product.brand && (
                <div className="flex justify-between gap-2">
                  <dt className="font-medium text-slate-500">Brand</dt>
                  <dd className="font-semibold text-slate-900">
                    {product.brand}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <dt className="font-medium text-slate-500">Availability</dt>
                <dd className="font-semibold text-slate-900">
                  {stockCount > 0 ? `${stockCount} in stock` : "Out of Stock"}
                </dd>
              </div>
            </dl>

            <ul className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm text-slate-600">
              <li>✓ Premium trusted brand quality</li>
              <li>✓ Fast shipping across the country</li>
              <li>✓ Easy returns within 30 days</li>
              <li>✓ Secure payment processing</li>
            </ul>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-soft">
            <p className="text-sm uppercase tracking-[0.3em] text-orange-600">
              Need help?
            </p>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Contact our support team for additional questions or personalized
              assistance. We're here to help!
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ProductDetails;