import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Star, Check, Eye } from "lucide-react";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";

const DEFAULT_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80";

const ProductCard = ({ product }) => {
  const { addToCart, cartItems = [], wishlist = [], toggleWishlist } = useCart();

  const productId = product._id || product.id;
  const title = product.name || product.title || "Home Cinema Equipment";
  const price = Number(product.price || 0);
  const oldPrice = product.oldPrice ? Number(product.oldPrice) : null;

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

  const inCart =
    Array.isArray(cartItems) &&
    cartItems.some((item) => (item._id || item.id) === productId);

  const rawImage =
    product.image || product.images?.[0]?.url || product.images?.[0] || "";
  const mappedImage =
    typeof getImageSrc === "function" ? getImageSrc(rawImage) : rawImage;
  const resolvedImage = mappedImage || rawImage || DEFAULT_FALLBACK_IMAGE;
  const fallbackSrc = product.fallbackImage || DEFAULT_FALLBACK_IMAGE;

  // Extract up to 2 key projector/screen specs to show on card
  const specHighlights = product.specs
    ? Object.values(product.specs).slice(0, 2)
    : [];

  const handleAddToCart = (event) => {
    event.stopPropagation();
    event.preventDefault();
    addToCart(
      {
        ...product,
        id: productId,
        _id: product._id || productId,
        name: title,
        price,
        image: resolvedImage,
      },
      1,
      { openDrawer: true },
    );
  };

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

  return (
    <motion.article
      whileHover={{ y: -6 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition duration-300 hover:border-neutral-400 hover:shadow-xl"
    >
      <div>
        {/* IMAGE CONTAINER */}
        <div className="relative mb-3.5 h-52 overflow-hidden rounded-lg bg-white border border-neutral-100">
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
              className="h-full w-full object-contain p-2 transition duration-500 group-hover:scale-105"
            />
          </Link>

          {/* DISCOUNT BADGE */}
          {discountPercent && (
            <span className="absolute top-2.5 left-2.5 rounded bg-red-600 px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-white uppercase">
              SAVE {discountPercent}%
            </span>
          )}

          {/* WISHLIST BUTTON */}
          <button
            type="button"
            onClick={handleToggleWishlist}
            className={`absolute top-2.5 right-2.5 z-20 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-md transition ${
              inWishlist
                ? "bg-rose-600 text-white"
                : "bg-white/95 text-neutral-800 hover:bg-neutral-950 hover:text-white"
            }`}
            aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart className={`h-4 w-4 ${inWishlist ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* VIVIDSTORM SERVICE & COUPON STRIP */}
        <div className="space-y-0.5 text-[10px] font-bold tracking-wider text-neutral-500 uppercase">
          <p>FREE SHIPPING</p>
          <p className="text-amber-700">10% OFF COUPON: VIVID10</p>
          <p>DUTY &amp; TAX PAID</p>
        </div>

        {/* CATEGORY */}
        <p className="mt-2.5 text-[10px] font-bold tracking-[0.18em] text-neutral-400 uppercase">
          {product.category || "HOME CINEMA"}
        </p>

        {/* PRODUCT TITLE */}
        <Link to={`/product/${productId}`}>
          <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-neutral-950 transition group-hover:text-amber-600">
            {title}
          </h3>
        </Link>

        {/* PROJECTOR / SCREEN SPEC PILLS */}
        {specHighlights.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {specHighlights.map((spec, idx) => (
              <span
                key={idx}
                className="line-clamp-1 max-w-full rounded border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[10px] font-medium text-neutral-600"
              >
                {String(spec)}
              </span>
            ))}
          </div>
        )}

        {/* STAR RATING */}
        <div className="mt-2.5 flex items-center gap-1.5 text-xs text-neutral-500">
          <div className="flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < Math.round(product.rating || 5)
                    ? "fill-amber-400 text-amber-400"
                    : "text-neutral-300"
                }`}
              />
            ))}
          </div>
          <span className="font-bold text-neutral-900">
            {product.rating || "4.9"}
          </span>
          <span>({product.reviews || 24})</span>
        </div>

        {/* PRICE */}
        <div className="mt-2.5 flex items-baseline gap-2">
          <span className="text-base font-black text-neutral-950">
            ₹{price.toLocaleString("en-IN")}
          </span>

          {oldPrice && oldPrice > price && (
            <span className="text-xs font-medium text-red-500 line-through">
              ₹{oldPrice.toLocaleString("en-IN")}
            </span>
          )}
        </div>
      </div>

      {/* ACTION BUTTONS: ADD TO CART + FULL DETAILS */}
      <div className="mt-4 flex flex-col gap-2">
        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={handleAddToCart}
          className={`flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-extrabold tracking-wide transition ${
            inCart
              ? "bg-[#f5c518] text-neutral-950 hover:bg-amber-400"
              : "bg-[#1d1d1f] text-white hover:bg-black"
          }`}
        >
          {inCart ? (
            <>
              <Check className="h-4 w-4" />
              <span>Added to Cart</span>
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Cart</span>
            </>
          )}
        </motion.button>

        <Link
          to={`/product/${productId}`}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-4 py-2 text-xs font-bold text-neutral-800 transition hover:border-neutral-300 hover:bg-neutral-100"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Full Details</span>
        </Link>
      </div>
    </motion.article>
  );
};

export default ProductCard;