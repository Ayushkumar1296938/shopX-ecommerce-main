import { useMemo, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Truck,
  ShieldCheck,
  Tag,
  MessageCircle,
  ChevronLeft,
  ChevronRight,
  Star,
  Check,
  ShoppingBag,
  Heart,
  Eye,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import PromoCards from "../components/PromoCards";
import ProductSection from "../components/ProductSection";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";
import catalogProducts from "../data/products";
import API from "../api";
import { getCachedProducts, setCachedProducts } from "../utils/productCache";

const CURRENCIES = [
  { code: "INR", symbol: "₹", rate: 1 },
  { code: "USD", symbol: "$", rate: 0.012 },
  { code: "EUR", symbol: "€", rate: 0.011 },
  { code: "AED", symbol: "د.إ", rate: 0.044 },
  { code: "GBP", symbol: "£", rate: 0.0094 },
];

const HERO_SLIDES = [
  {
    id: 1,
    eyebrow: "HOME THEATER & AV SHOWCASE",
    title: "True Cinema Sound,\n4K Laser Projection.",
    subtitle:
      "Explore AV receivers, Dolby Atmos soundbars, 4K/short-throw projectors, and complete 5.1 home theater packages.",
    primaryCta: "Shop AV & Projectors",
    secondaryCta: "Browse Catalog",
    image:
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1920&q=85",
  },
  {
    id: 2,
    eyebrow: "4K & SHORT-THROW LASER PROJECTORS",
    title: "Big Screen Clarity\nAt Home.",
    subtitle:
      "Compare Epson, BenQ, and Formovie 4K UHD and ultra-short-throw laser projectors built for living rooms and dedicated theaters.",
    primaryCta: "Shop Projectors",
    secondaryCta: "View Full Details",
    image:
      "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1920&q=85",
  },
  {
    id: 3,
    eyebrow: "AV RECEIVERS & SURROUND SOUND",
    title: "8K Dolby Atmos &\n5.1 Home Theater.",
    subtitle:
      "Pair Denon AV receivers and JBL Dolby Atmos soundbars with surround packages for room-filling movie audio.",
    primaryCta: "Shop Audio & Bundles",
    secondaryCta: "Explore All Items",
    image:
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=1920&q=85",
  },
];

const TRUST_FEATURES = [
  {
    icon: Truck,
    title: "Fast Insured Delivery",
    subtitle: "Careful door-to-door shipping",
  },
  {
    icon: ShieldCheck,
    title: "Official Warranty",
    subtitle: "Genuine AV & projector gear",
  },
  {
    icon: Tag,
    title: "GST & Deal Savings",
    subtitle: "Bundle & seasonal offers",
  },
  {
    icon: MessageCircle,
    title: "Expert AV Support",
    subtitle: "Help matching screens, receivers & speakers",
  },
];

const getInitialTimeLeft = () => 6 * 3600 + 40 * 60 + 7;

const Home = () => {
  const navigate = useNavigate();
  const cartContext = useCart();
  const {
    addToCart,
    setCartOpen,
    wishlist = [],
    toggleWishlist,
  } = cartContext || {};

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [products, setProducts] = useState(() => catalogProducts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(getInitialTimeLeft);
  const [currency, setCurrency] = useState(CURRENCIES[0]);

  const [quickItem, setQuickItem] = useState(null);
  const [selectedVariant, setSelectedVariant] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const productsRef = useRef(null);
  const finderRef = useRef(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 2600);
  };

  const formatPrice = (inrValue) => {
    const numeric = Number(inrValue || 0);
    const converted = numeric * currency.rate;
    if (currency.code === "INR") {
      return `₹${Math.round(converted).toLocaleString("en-IN")}`;
    }
    return `${currency.symbol}${converted.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const resolveImage = (img) =>
    (typeof getImageSrc === "function" && getImageSrc(img)) ||
    img ||
    "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=800&q=80";

  const handleAddItemToCart = (item, variant = "", openDrawer = true) => {
    const productId = item._id || item.id;
    const title = item.name || item.title || "Home Cinema Equipment";
    const priceInr = Number(item.price ?? item.priceInr ?? 0);
    const chosenVariant =
      variant ||
      item.variant ||
      (Array.isArray(item.variants) ? item.variants[0] : "") ||
      item.brand ||
      "Standard";

    const cartPayload = {
      ...item,
      id: productId,
      _id: item._id || productId,
      name: title,
      title,
      price: priceInr,
      priceInr,
      variant: chosenVariant,
      category: item.category || "Home Cinema",
      description: item.description || "",
      specs: item.specs || {},
      countInStock: Number(item.countInStock ?? item.stock ?? 5),
      image: resolveImage(item.image),
      qty: 1,
      quantity: 1,
    };

    if (typeof addToCart === "function") {
      addToCart(cartPayload, 1, { openDrawer });
    }

    triggerToast(`Added "${title.slice(0, 34)}..." to cart`);
    if (openDrawer && typeof setCartOpen === "function") {
      setCartOpen(true);
    }
  };

  const handleToggleWishlist = (e, item) => {
    e.stopPropagation();
    const productId = item._id || item.id;
    const title = item.name || item.title || "Item";
    if (typeof toggleWishlist === "function") {
      toggleWishlist(productId);
      triggerToast(`Updated wishlist for "${title.slice(0, 28)}..."`);
    }
  };

  const isWishlisted = (id) =>
    Array.isArray(wishlist) &&
    wishlist.some((w) =>
      typeof w === "object" ? (w._id || w.id) === id : w === id,
    );

  const openQuickBuyModal = (e, item) => {
    e.stopPropagation();
    setQuickItem(item);
    const variants =
      item.variants || (item.specs ? Object.values(item.specs) : ["Standard"]);
    setSelectedVariant(variants[0] || "Standard");
  };

  // Merge API products with catalogProducts so local AV/projector items are always available
  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      const cacheKey = "/products";
      const cachedProducts = getCachedProducts(cacheKey);
      if (Array.isArray(cachedProducts) && cachedProducts.length > 0) {
        setProducts(cachedProducts);
      }

      setError(null);
      try {
        const { data } = await API.get(cacheKey, {
          signal: controller.signal,
        });
        const fetched = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
            ? data.products
            : [];

        if (fetched.length > 0) {
          const seenIds = new Set(fetched.map((p) => String(p._id || p.id)));
          const merged = [
            ...fetched,
            ...catalogProducts.filter(
              (p) => !seenIds.has(String(p._id || p.id)),
            ),
          ];
          setProducts(merged);
          setCachedProducts(cacheKey, merged);
        } else {
          setProducts(catalogProducts);
        }
      } catch (err) {
        if (err.name === "CanceledError") return;
        setProducts(catalogProducts);
        console.warn("Using local catalog products:", err.message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const slideTimer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(slideTimer);
  }, [isPaused]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : getInitialTimeLeft()));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const countdown = useMemo(() => {
    const days = Math.floor(secondsLeft / 86400);
    const hours = Math.floor((secondsLeft % 86400) / 3600);
    const minutes = Math.floor((secondsLeft % 3600) / 60);
    const seconds = secondsLeft % 60;
    const pad = (val) => String(val).padStart(2, "0");
    return [
      { label: "DAYS", value: pad(days) },
      { label: "HOURS", value: pad(hours) },
      { label: "MINUTES", value: pad(minutes) },
      { label: "SECONDS", value: pad(seconds) },
    ];
  }, [secondsLeft]);

  const categories = useMemo(() => {
    return [
      ...new Set(
        products
          .map((product) => String(product.category || "").trim())
          .filter(Boolean),
      ),
    ].sort();
  }, [products]);

  const featuredProducts = useMemo(() => products.slice(0, 4), [products]);
  const projectorAndAudioProducts = useMemo(
    () => products.slice(4, 8),
    [products],
  );

  const scrollToProducts = (category = null) => {
    if (category) {
      setSelectedCategory(category);
    }
    productsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const scrollToFinder = () => {
    finderRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <div className="relative bg-white text-neutral-900">
      {/* CURRENCY BAR */}
      <div className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between px-4 py-2 text-xs sm:px-6 lg:px-8">
          <span className="font-semibold text-neutral-600">
            Showing {products.length} Home Cinema &amp; AV Products
          </span>
          <div className="flex items-center gap-2">
            <label htmlFor="currency-select" className="text-neutral-500">
              Currency:
            </label>
            <select
              id="currency-select"
              value={currency.code}
              onChange={(e) => {
                const found = CURRENCIES.find((c) => c.code === e.target.value);
                if (found) setCurrency(found);
              }}
              className="rounded border border-neutral-300 bg-white px-2 py-1 text-xs font-bold text-neutral-900"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* TOAST FEEDBACK */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-neutral-800 bg-neutral-950 px-5 py-2.5 text-xs font-bold text-amber-400 shadow-2xl"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. HERO SECTION */}
      <section
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="group relative h-[500px] w-full overflow-hidden bg-neutral-950 text-white sm:h-[560px]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0.3, scale: 1.0 }}
            animate={{ opacity: 1, scale: 1.06 }}
            exit={{ opacity: 0.2 }}
            transition={{
              opacity: { duration: 0.7, ease: "easeInOut" },
              scale: { duration: 6, ease: "linear" },
            }}
            className="absolute inset-0"
          >
            <img
              src={currentSlide.image}
              alt={currentSlide.title}
              className="h-full w-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/20" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-center px-6 sm:px-12 lg:px-16">
          <div className="max-w-xl">
            <p className="text-[11px] font-extrabold tracking-[0.2em] text-amber-400 uppercase sm:text-xs">
              {currentSlide.eyebrow}
            </p>
            <h1 className="mt-3 whitespace-pre-line text-4xl leading-[1.06] font-extrabold tracking-tight text-white sm:text-5xl lg:text-[56px]">
              {currentSlide.title}
            </h1>
            <p className="mt-4 text-xs leading-relaxed text-neutral-200 sm:text-sm">
              {currentSlide.subtitle}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {countdown.map((unit) => (
                <div
                  key={unit.label}
                  className="flex items-baseline gap-1.5 rounded border border-white/15 bg-black/75 px-3 py-2 backdrop-blur-md"
                >
                  <span className="text-lg font-extrabold text-white sm:text-xl">
                    {unit.value}
                  </span>
                  <span className="text-[9px] font-semibold tracking-wider text-neutral-400 uppercase">
                    {unit.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToProducts()}
                className="rounded bg-[#f5c518] px-5 py-2.5 text-xs font-extrabold tracking-wide text-neutral-950 shadow-lg transition hover:bg-amber-400 sm:text-sm"
              >
                {currentSlide.primaryCta}
              </button>
              <button
                type="button"
                onClick={scrollToFinder}
                className="rounded border border-white/35 bg-black/60 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:border-white hover:bg-black/80 sm:text-sm"
              >
                {currentSlide.secondaryCta}
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            setActiveSlide(
              (prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length,
            )
          }
          aria-label="Previous slide"
          className="absolute top-1/2 left-3 z-20 -translate-y-1/2 rounded-full border border-white/20 bg-black/50 p-2 text-white opacity-0 transition group-hover:opacity-100 hover:bg-black/80"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() =>
            setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)
          }
          aria-label="Next slide"
          className="absolute top-1/2 right-4 z-20 -translate-y-1/2 rounded-full border border-white/20 bg-black/50 p-2 text-white opacity-0 transition group-hover:opacity-100 hover:bg-black/80"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </section>

      {/* 2. TRUST BAR */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 divide-y divide-neutral-200 px-4 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:px-8">
          {TRUST_FEATURES.map((item) => {
            const IconComp = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 px-5 py-5"
              >
                <IconComp className="h-5 w-5 shrink-0 text-neutral-900" />
                <div>
                  <h3 className="text-xs font-bold text-neutral-950 sm:text-sm">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-neutral-500">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. FEATURED DEALS & AV RECEIVERS / PROJECTORS */}
      <section
        ref={finderRef}
        className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
            Featured AV Receivers, Projectors &amp; Home Theater
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-xs text-neutral-500 sm:text-sm">
            Click Full Details on any product to inspect complete specs,
            description, and stock, or Add to Cart directly.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((item) => {
            const productId = item._id || item.id;
            const title = item.name || item.title;
            const price = Number(item.price || 0);
            const oldPrice = item.oldPrice ? Number(item.oldPrice) : null;

            return (
              <div
                key={productId}
                className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:shadow-md"
              >
                <div>
                  <div className="relative h-48 overflow-hidden rounded-lg bg-neutral-900">
                    <Link to={`/product/${productId}`} className="block h-full">
                      <img
                        src={resolveImage(item.image)}
                        alt={title}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    {item.badge && (
                      <span className="absolute top-2.5 left-2.5 rounded bg-neutral-950/85 px-2 py-0.5 text-[10px] font-extrabold text-amber-400 uppercase">
                        {item.badge}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={(e) => handleToggleWishlist(e, item)}
                      aria-label="Save to wishlist"
                      className="absolute top-2.5 right-2.5 rounded-full bg-white/90 p-1.5 text-neutral-800 shadow transition hover:bg-white"
                    >
                      <Heart
                        className={`h-4 w-4 ${
                          isWishlisted(productId)
                            ? "fill-rose-600 text-rose-600"
                            : ""
                        }`}
                      />
                    </button>
                  </div>

                  <p className="mt-3 text-[10px] font-bold tracking-wider text-amber-700 uppercase">
                    {item.category} • {item.brand}
                  </p>
                  <Link to={`/product/${productId}`}>
                    <h3 className="mt-1 line-clamp-2 text-sm font-bold text-neutral-950 transition hover:text-amber-600">
                      {title}
                    </h3>
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-xs text-neutral-500">
                    {item.description}
                  </p>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-sm font-black text-neutral-950">
                      {formatPrice(price)}
                    </span>
                    {oldPrice && oldPrice > price && (
                      <span className="text-xs text-neutral-400 line-through">
                        {formatPrice(oldPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleAddItemToCart(item)}
                    className="flex w-full items-center justify-center gap-1.5 rounded bg-[#1d1d1f] py-2.5 text-xs font-bold text-white transition hover:bg-black"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    <span>Add to Cart</span>
                  </button>
                  <div className="flex gap-2">
                    <Link
                      to={`/product/${productId}`}
                      className="flex flex-1 items-center justify-center gap-1 rounded border border-neutral-300 py-2 text-xs font-bold text-neutral-800 transition hover:bg-neutral-100"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Full Details</span>
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => openQuickBuyModal(e, item)}
                      className="rounded border border-neutral-300 px-3 py-2 text-xs font-bold text-neutral-800 transition hover:bg-neutral-100"
                    >
                      Specs
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. BEST IN PROJECTORS & BUNDLES */}
      <section className="bg-neutral-50 py-14">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
                Best in Projectors &amp; Home Theater Packages
              </h2>
              <p className="mt-1 text-xs text-neutral-500 sm:text-sm">
                Short-throw laser projectors, ultra-short-throw units, and 5.1
                surround packages.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/shop")}
              className="self-start rounded border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-900 transition hover:bg-neutral-100 sm:self-auto"
            >
              View All Products →
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {projectorAndAudioProducts.map((item) => {
              const productId = item._id || item.id;
              const title = item.name || item.title;
              const price = Number(item.price || 0);
              const oldPrice = item.oldPrice ? Number(item.oldPrice) : null;

              return (
                <div
                  key={productId}
                  className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-4 shadow-sm transition hover:shadow-md"
                >
                  <div>
                    <div className="relative h-44 overflow-hidden rounded-lg bg-neutral-900">
                      <Link
                        to={`/product/${productId}`}
                        className="block h-full"
                      >
                        <img
                          src={resolveImage(item.image)}
                          alt={title}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="mt-2 flex items-center gap-1 text-amber-400" />
                    </div>

                    <p className="mt-3 text-[10px] font-bold tracking-wider text-neutral-400 uppercase">
                      {item.category}
                    </p>
                    <Link to={`/product/${productId}`}>
                      <h3 className="mt-1 line-clamp-2 text-sm font-bold text-neutral-950 transition hover:text-amber-600">
                        {title}
                      </h3>
                    </Link>

                    <div className="mt-2 flex items-center gap-1 text-xs text-neutral-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold text-neutral-900">
                        {item.rating || "4.9"}
                      </span>
                      <span>({item.reviews || 20})</span>
                    </div>

                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="text-sm font-black text-neutral-950">
                        {formatPrice(price)}
                      </span>
                      {oldPrice && oldPrice > price && (
                        <span className="text-xs text-red-500 line-through">
                          {formatPrice(oldPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleAddItemToCart(item)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded bg-[#1d1d1f] py-2 text-xs font-bold text-white transition hover:bg-black"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      <span>Add to Cart</span>
                    </button>
                    <Link
                      to={`/product/${productId}`}
                      className="inline-flex items-center justify-center rounded border border-neutral-300 px-3 py-2 text-xs font-bold text-neutral-800 transition hover:bg-neutral-100"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <PromoCards />

      {/* 5. FULL FILTERABLE PRODUCT SECTION */}
      <div ref={productsRef}>
        <ProductSection
          products={products}
          loading={loading}
          error={error}
          categories={categories}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />
      </div>

      {/* SPECS / QUICK ADD MODAL */}
      <AnimatePresence>
        {quickItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-bold tracking-wider text-amber-700 uppercase">
                    {quickItem.category} • {quickItem.brand}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-neutral-950">
                    {quickItem.name || quickItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickItem(null)}
                  className="rounded-full p-1.5 text-neutral-500 hover:bg-neutral-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-neutral-600">
                {quickItem.description}
              </p>

              {quickItem.specs && (
                <div className="mt-4 space-y-1.5 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-xs">
                  {Object.entries(quickItem.specs).map(([key, val]) => (
                    <div key={key} className="flex justify-between gap-2">
                      <span className="font-semibold capitalize text-neutral-500">
                        {key}
                      </span>
                      <span className="font-bold text-neutral-900">
                        {String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center justify-between">
                <span className="text-lg font-black text-neutral-950">
                  {formatPrice(quickItem.price ?? quickItem.priceInr)}
                </span>
                <span className="text-xs font-semibold text-neutral-500">
                  Stock: {Number(quickItem.countInStock ?? 0)}
                </span>
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    handleAddItemToCart(quickItem, selectedVariant);
                    setQuickItem(null);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#1d1d1f] py-2.5 text-xs font-bold text-white hover:bg-black"
                >
                  <Check className="h-4 w-4" />
                  <span>Add to Cart</span>
                </button>
                <Link
                  to={`/product/${quickItem._id || quickItem.id}`}
                  onClick={() => setQuickItem(null)}
                  className="flex items-center justify-center rounded-lg border border-neutral-300 px-4 py-2.5 text-xs font-bold text-neutral-900 hover:bg-neutral-100"
                >
                  Full Details Page
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;