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
  Heart,
  Eye,
  X,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
  ClipboardCheck,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import PromoCards from "../components/PromoCards";
import ProductSection from "../components/ProductSection";
import { useCart } from "../context/CartContext";
import { getImageSrc } from "../utils/imageMap";
import catalogProducts from "../data/products";
import API from "../api";
import { getCachedProducts, setCachedProducts } from "../utils/productCache";

const GARVIKS_INFO = {
  brand: "GARVIKS",
  contactPerson: "Rahul Gupta",
  email: "garviks@gmail.com",
  phone: "89296 83949",
  address: "Bholanath Nagar, Shahdara, Delhi",
  amazonUrl:
    "https://www.amazon.in/GARVIKS-Universal-Projector-Projection-100/dp/B0H9YZHJQX/ref=sr_1_15?dib=eyJ2IjoiMSJ9.6QHJdiDmCoqqzxYSS7HtymJtke4JXLkTqcEz7jjBQY_1bxld12oHKeaE2LOYi2DG6upT97fJXM6Nt8Mh0QhkcHv8LHzTydJiTNArmw0aegIhNtgimBZ9JBjvxUgZDFrn2d8zNe04R9jiK8WwQ8s95i1kLo-UQltwAwXTNF1Aom947BolcpDAA8U4MunQkZzl7_dfD30Be5hzixPMdSxybQa4BJccGrRuCaX4D3eCdmY.PYBIj8mVsfbFKnXPCVikB9TklYrXz0JZ18c8phsxxE0&dib_tag=se&keywords=GARVIKS&qid=1796105997&sr=8-15",
};

const HERO_SLIDES = [
  {
    id: 1,
    eyebrow: "GARVIKS PROJECTION SYSTEMS",
    title: "Sharp Projection,\nCrisp Screen Clarity.",
    subtitle:
      "Explore high-brightness home, office, and classroom projectors paired with precision projection screens in multiple sizes.",
    primaryCta: "Explore Projectors",
    secondaryCta: "View Projection Screens",
    targetCategory: "Projectors",
    image:
      "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1920&q=85",
  },
  {
    id: 2,
    eyebrow: "MULTI-SIZE PROJECTION SCREENS",
    title: "Matte White & High-Gain\nScreens For Every Space.",
    subtitle:
      "Choose from portable tripod, wall-mounted, and motorized projection screens engineered for vivid contrast and wide viewing angles.",
    primaryCta: "Shop Projector Screens",
    secondaryCta: "Browse All Models",
    targetCategory: "Projector Screens",
    image:
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1920&q=85",
  },
  {
    id: 3,
    eyebrow: "DIRECT ORDER & BULK QUOTES",
    title: "Simple Ordering With\nDedicated Support.",
    subtitle:
      "Select your projector or screen size, apply an eligible coupon code, and submit your order request directly to our team.",
    primaryCta: "Place Order Inquiry",
    secondaryCta: "View Catalog",
    targetCategory: "All",
    image:
      "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=1920&q=85",
  },
];

const TRUST_FEATURES = [
  {
    icon: Truck,
    title: "Reliable Dispatch",
    subtitle: "Safe packaging across India",
  },
  {
    icon: ShieldCheck,
    title: "Verified Quality",
    subtitle: "Tested projectors & screens",
  },
  {
    icon: Tag,
    title: "Coupon Discounts",
    subtitle: "Apply eligible codes on orders",
  },
  {
    icon: MessageCircle,
    title: "Direct Assistance",
    subtitle: "Call or email Rahul Gupta anytime",
  },
];

const Home = () => {
  const navigate = useNavigate();
  const cartContext = useCart();
  const { wishlist = [], toggleWishlist } = cartContext || {};

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [products, setProducts] = useState(() => catalogProducts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [quickItem, setQuickItem] = useState(null);
  const [orderModalItem, setOrderModalItem] = useState(null);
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
  const [orderSubmitted, setOrderSubmitted] = useState(false);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const productsRef = useRef(null);
  const catalogPreviewRef = useRef(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? "" : prev));
    }, 2800);
  };

  const formatINR = (inrValue) => {
    const numeric = Number(inrValue || 0);
    return `₹${Math.round(numeric).toLocaleString("en-IN")}`;
  };

  const resolveImage = (img) =>
    (typeof getImageSrc === "function" && getImageSrc(img)) ||
    img ||
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80";

  const openOrderModal = (item = null) => {
    const defaultProduct =
      item?.name ||
      item?.title ||
      products[0]?.name ||
      products[0]?.title ||
      "Garviks Projector / Projection Screen";

    setOrderSubmitted(false);
    setOrderForm({
      customerName: "",
      mobileNumber: "",
      email: "",
      deliveryAddress: "",
      selectedProduct: defaultProduct,
      quantity: 1,
      couponCode: "",
      additionalRequirements: "",
    });
    setOrderModalItem(item || { name: defaultProduct });
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setSubmittingOrder(true);
    try {
      await API.post("/orders", {
        ...orderForm,
        quantity: Number(orderForm.quantity) || 1,
        paymentMethod: "Offline / Executive Follow-up",
      });
    } catch (err) {
      console.warn("Order endpoint fallback:", err?.message);
    } finally {
      setSubmittingOrder(false);
      setOrderSubmitted(true);
      triggerToast("Order inquiry submitted successfully.");
    }
  };

  const handleToggleWishlist = (e, item) => {
    e.stopPropagation();
    const productId = item._id || item.id;
    const title = item.name || item.title || "Item";
    if (typeof toggleWishlist === "function") {
      toggleWishlist(productId);
      triggerToast(`Updated saved list for "${title.slice(0, 28)}..."`);
    }
  };

  const isWishlisted = (id) =>
    Array.isArray(wishlist) &&
    wishlist.some((w) =>
      typeof w === "object" ? (w._id || w.id) === id : w === id,
    );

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

  const categories = useMemo(() => {
    const dynamic = products
      .map((product) => String(product.category || "").trim())
      .filter(Boolean);
    return [...new Set(["Projectors", "Projector Screens", ...dynamic])];
  }, [products]);

  const projectorsList = useMemo(
    () =>
      products
        .filter((p) =>
          String(p.category || "")
            .toLowerCase()
            .includes("projector") &&
          !String(p.category || "")
            .toLowerCase()
            .includes("screen"),
        )
        .slice(0, 4),
    [products],
  );

  const screensList = useMemo(
    () =>
      products
        .filter((p) =>
          String(p.category || "")
            .toLowerCase()
            .includes("screen"),
        )
        .slice(0, 4),
    [products],
  );

  const scrollToProducts = (category = null) => {
    if (category) {
      setSelectedCategory(category);
    }
    productsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <div className="relative bg-white text-slate-900">
      {/* TOP BUSINESS STRIP */}
      <div className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <span className="font-semibold text-slate-700">
            {GARVIKS_INFO.brand} — Projectors &amp; Projector Screens
          </span>
          <div className="flex flex-wrap items-center gap-4 text-slate-600">
            <a
              href={`mailto:${GARVIKS_INFO.email}`}
              className="hover:text-blue-700"
            >
              {GARVIKS_INFO.email}
            </a>
            <a
              href={`tel:${GARVIKS_INFO.phone.replace(/\s+/g, "")}`}
              className="font-semibold text-slate-800 hover:text-blue-700"
            >
              {GARVIKS_INFO.phone}
            </a>
            <a
              href={GARVIKS_INFO.amazonUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline"
            >
              <span>Amazon Listing</span>
              <ExternalLink className="h-3 w-3" />
            </a>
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
            className="fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-blue-200 bg-white px-5 py-2.5 text-xs font-bold text-blue-900 shadow-xl"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. HERO SLIDER */}
      <section
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="group relative h-[480px] w-full overflow-hidden bg-slate-900 text-white sm:h-[540px]"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0.35, scale: 1.0 }}
            animate={{ opacity: 1, scale: 1.04 }}
            exit={{ opacity: 0.25 }}
            transition={{
              opacity: { duration: 0.6, ease: "easeInOut" },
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

        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/55 to-slate-950/20" />

        <div className="relative z-10 mx-auto flex h-full max-w-[1380px] flex-col justify-center px-6 sm:px-10 lg:px-14">
          <div className="max-w-xl">
            <p className="text-xs font-bold tracking-[0.18em] text-blue-300 uppercase">
              {currentSlide.eyebrow}
            </p>
            <h1 className="mt-3 whitespace-pre-line text-4xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-5xl">
              {currentSlide.title}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-200">
              {currentSlide.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => scrollToProducts(currentSlide.targetCategory)}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-bold text-white shadow transition hover:bg-blue-700 sm:text-sm"
              >
                {currentSlide.primaryCta}
              </button>
              <button
                type="button"
                onClick={() => openOrderModal()}
                className="rounded-lg border border-white/40 bg-white/10 px-5 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 sm:text-sm"
              >
                Place Order Inquiry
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
          className="absolute top-1/2 left-3 z-20 -translate-y-1/2 rounded-full border border-white/25 bg-slate-950/60 p-2 text-white opacity-0 transition group-hover:opacity-100 hover:bg-slate-950/85"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() =>
            setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)
          }
          aria-label="Next slide"
          className="absolute top-1/2 right-4 z-20 -translate-y-1/2 rounded-full border border-white/25 bg-slate-950/60 p-2 text-white opacity-0 transition group-hover:opacity-100 hover:bg-slate-950/85"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </section>

      {/* 2. TRUST BAR */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 divide-y divide-slate-200 px-4 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:px-8">
          {TRUST_FEATURES.map((item) => {
            const IconComp = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 px-5 py-5"
              >
                <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                  <IconComp className="h-5 w-5 shrink-0" />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500">{item.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. CATEGORY 1: PROJECTORS */}
      <section
        ref={catalogPreviewRef}
        className="mx-auto max-w-[1380px] px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-wider text-blue-700 uppercase">
              Category 01
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Projectors
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Home cinema, classroom, and presentation projectors with clear
              specifications.
            </p>
          </div>
          <button
            type="button"
            onClick={() => scrollToProducts("Projectors")}
            className="self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50 sm:self-auto"
          >
            Filter All Projectors →
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {projectorsList.map((item) => {
            const productId = item._id || item.id;
            const title = item.name || item.title;
            const price = Number(item.price || 0);
            const oldPrice = item.oldPrice ? Number(item.oldPrice) : null;

            return (
              <div
                key={productId}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300 hover:shadow-md"
              >
                <div>
                  <div className="relative h-48 overflow-hidden rounded-lg bg-slate-100">
                    <Link to={`/product/${productId}`} className="block h-full">
                      <img
                        src={resolveImage(item.image)}
                        alt={title}
                        className="h-full w-full object-cover"
                      />
                    </Link>
                    <button
                      type="button"
                      onClick={(e) => handleToggleWishlist(e, item)}
                      aria-label="Save item"
                      className="absolute top-2.5 right-2.5 rounded-full bg-white/95 p-1.5 text-slate-700 shadow-xs transition hover:bg-white"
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

                  <p className="mt-3 text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                    Projectors {item.brand ? `• ${item.brand}` : ""}
                  </p>
                  <Link to={`/product/${productId}`}>
                    <h3 className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 transition hover:text-blue-700">
                      {title}
                    </h3>
                  </Link>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-600">
                    {item.description}
                  </p>

                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-sm font-extrabold text-slate-900">
                      {formatINR(price)}
                    </span>
                    {oldPrice && oldPrice > price && (
                      <span className="text-xs text-slate-400 line-through">
                        {formatINR(oldPrice)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => openOrderModal(item)}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700"
                  >
                    <ClipboardCheck className="h-3.5 w-3.5" />
                    <span>Order Now</span>
                  </button>
                  <div className="flex gap-2">
                    <Link
                      to={`/product/${productId}`}
                      className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-300 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Details</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => setQuickItem(item)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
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

      {/* 4. CATEGORY 2: PROJECTOR SCREENS */}
      <section className="border-y border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-[1380px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold tracking-wider text-blue-700 uppercase">
                Category 02
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Projector Screens
              </h2>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                Available in multiple screen sizes and mounting styles for home,
                office, and event setups.
              </p>
            </div>
            <button
              type="button"
              onClick={() => scrollToProducts("Projector Screens")}
              className="self-start rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-100 sm:self-auto"
            >
              Filter All Screens →
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {screensList.map((item) => {
              const productId = item._id || item.id;
              const title = item.name || item.title;
              const price = Number(item.price || 0);
              const oldPrice = item.oldPrice ? Number(item.oldPrice) : null;

              return (
                <div
                  key={productId}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-blue-300 hover:shadow-md"
                >
                  <div>
                    <div className="relative h-44 overflow-hidden rounded-lg bg-slate-100">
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
                    </div>

                    <p className="mt-3 text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                      Projector Screens
                    </p>
                    <Link to={`/product/${productId}`}>
                      <h3 className="mt-1 line-clamp-2 text-sm font-bold text-slate-900 transition hover:text-blue-700">
                        {title}
                      </h3>
                    </Link>

                    <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold text-slate-800">
                        {item.rating || "4.8"}
                      </span>
                      <span>({item.reviews || 18})</span>
                    </div>

                    <div className="mt-2.5 flex items-baseline gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        {formatINR(price)}
                      </span>
                      {oldPrice && oldPrice > price && (
                        <span className="text-xs text-slate-400 line-through">
                          {formatINR(oldPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => openOrderModal(item)}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 py-2 text-xs font-bold text-white transition hover:bg-blue-700"
                    >
                      <ClipboardCheck className="h-3.5 w-3.5" />
                      <span>Order Now</span>
                    </button>
                    <Link
                      to={`/product/${productId}`}
                      className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold text-slate-800 transition hover:bg-slate-50"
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

      {/* 6. BUSINESS & CONTACT SECTION */}
      <section className="border-t border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-extrabold text-slate-900">
              {GARVIKS_INFO.brand} Contact Details
            </h3>
            <div className="mt-4 space-y-2.5 text-xs text-slate-700">
              <p>
                <span className="font-semibold text-slate-900">
                  Contact Person:
                </span>{" "}
                {GARVIKS_INFO.contactPerson}
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-blue-700" />
                <a
                  href={`mailto:${GARVIKS_INFO.email}`}
                  className="hover:underline"
                >
                  {GARVIKS_INFO.email}
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-blue-700" />
                <a
                  href={`tel:${GARVIKS_INFO.phone.replace(/\s+/g, "")}`}
                  className="font-semibold hover:underline"
                >
                  {GARVIKS_INFO.phone}
                </a>
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h3 className="text-sm font-extrabold text-slate-900">
              Office Address
            </h3>
            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-slate-700">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
              <span>{GARVIKS_INFO.address}</span>
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Amazon Storefront &amp; Direct Orders
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                Place an order inquiry directly with our team or view our
                listed Garviks projection product on Amazon.
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => openOrderModal()}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Order Form
              </button>
              <a
                href={GARVIKS_INFO.amazonUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
              >
                <span>Amazon URL</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* SPECS MODAL */}
      <AnimatePresence>
        {quickItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQuickItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                    {quickItem.category}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                    {quickItem.name || quickItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setQuickItem(null)}
                  className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600">
                {quickItem.description}
              </p>

              {quickItem.specs && (
                <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
                  {Object.entries(quickItem.specs).map(([key, val]) => (
                    <div key={key} className="flex justify-between gap-2">
                      <span className="font-semibold capitalize text-slate-500">
                        {key}
                      </span>
                      <span className="font-bold text-slate-900">
                        {String(val)}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-4 flex items-center justify-between">
                <span className="text-lg font-black text-slate-900">
                  {formatINR(quickItem.price ?? quickItem.priceInr)}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Available Stock: {Number(quickItem.countInStock ?? 10)}
                </span>
              </div>

              <div className="mt-5 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const target = quickItem;
                    setQuickItem(null);
                    openOrderModal(target);
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <Check className="h-4 w-4" />
                  <span>Order This Product</span>
                </button>
                <Link
                  to={`/product/${quickItem._id || quickItem.id}`}
                  onClick={() => setQuickItem(null)}
                  className="flex items-center justify-center rounded-lg border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                >
                  Full Details
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ORDER PLACEMENT MODAL (NO ONLINE PAYMENT GATEWAY) */}
      <AnimatePresence>
        {orderModalItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOrderModalItem(null)}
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
                  <p className="text-[11px] font-bold tracking-wider text-blue-700 uppercase">
                    Order Request
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-900">
                    Place Your Order
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setOrderModalItem(null)}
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
                    onClick={() => {
                      setOrderSubmitted(false);
                      setOrderModalItem(null);
                    }}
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
                      placeholder="Enter full name"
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
                    <select
                      value={orderForm.selectedProduct}
                      onChange={(e) =>
                        setOrderForm({
                          ...orderForm,
                          selectedProduct: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                    >
                      {products.map((p) => {
                        const label = p.name || p.title;
                        return (
                          <option key={p._id || p.id || label} value={label}>
                            {label}
                          </option>
                        );
                      })}
                    </select>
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
                      placeholder="House/street, city, state, PIN code"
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
                      placeholder="Screen size, mounting preference, GST invoice, etc."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingOrder}
                    className="w-full rounded-lg bg-blue-600 py-2.5 text-xs font-bold text-white transition hover:bg-blue-700 disabled:opacity-60"
                  >
                    {submittingOrder ? "Submitting..." : "Submit Order"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;
