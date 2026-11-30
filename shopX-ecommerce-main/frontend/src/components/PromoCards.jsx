import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { promoHighlights } from "../data/products";
import { getImageSrc } from "../utils/imageMap";

const FALLBACK_PROMOS = [
  {
    id: "promo-av-receivers",
    tag: "AV RECEIVERS",
    badge: "DEAL OF THE WEEK",
    title: "8K Dolby Atmos & 3D Surround",
    subtitle: "Denon receivers & 5.1 home theater packages",
    cta: "Shop Audio",
    category: "AV Receivers",
    image:
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "promo-projectors",
    tag: "4K & LASER PROJECTORS",
    badge: "BEST IN PROJECTORS",
    title: "Big-Screen Home Cinema",
    subtitle: "ViewSonic, BenQ, Epson & Formovie 4K projectors",
    cta: "Shop Projectors",
    category: "4K Projectors",
    image:
      "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "promo-soundbars",
    tag: "SOUNDBARS",
    badge: "SURROUND SOUND",
    title: "Wireless Cinema Sound",
    subtitle: "Multi-channel Dolby Atmos bars & subwoofers",
    cta: "Shop Soundbars",
    category: "Soundbars",
    image:
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80",
  },
];

const PromoCards = ({ onSelectCategory }) => {
  const items =
    Array.isArray(promoHighlights) && promoHighlights.length > 0
      ? promoHighlights
      : FALLBACK_PROMOS;

  return (
    <section className="mx-auto max-w-[1380px] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-extrabold tracking-[0.2em] text-amber-700 uppercase">
            CURATED COLLECTIONS
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-neutral-950 sm:text-3xl">
            Home Cinema &amp; Audio Highlights
          </h2>
        </div>

        <Link
          to="/shop"
          onClick={() => {
            if (typeof onSelectCategory === "function") {
              onSelectCategory("All");
            }
          }}
          className="inline-flex items-center gap-1 text-xs font-bold text-neutral-700 underline underline-offset-4 transition hover:text-neutral-950"
        >
          <span>Browse full catalog</span>
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {items.map((promo, index) => {
          const fallbackItem = FALLBACK_PROMOS[index % FALLBACK_PROMOS.length];
          const id = promo.id || `promo-${index}`;
          const heading =
            promo.title || promo.heading || "Home Cinema Collection";
          const desc =
            promo.subtitle ||
            promo.description ||
            "Explore featured projectors, receivers, and surround audio.";
          const badge = promo.badge || promo.tag || "FEATURED";
          const ctaText = promo.cta || "Explore";
          const category = promo.category || "All";
          const targetUrl =
            promo.to ||
            promo.link ||
            (category && category !== "All"
              ? `/shop?category=${encodeURIComponent(category)}`
              : "/shop");

          const rawImg = promo.image || promo.img || "";
          const mappedImg =
            typeof getImageSrc === "function" ? getImageSrc(rawImg) : rawImg;
          const resolvedImg = mappedImg || fallbackItem.image;

          return (
            <motion.article
              key={id}
              whileHover={{ y: -4 }}
              className="group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-950 p-6 text-white shadow-sm transition hover:shadow-xl"
            >
              <img
                src={resolvedImg}
                alt={heading}
                loading="eager"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = fallbackItem.image;
                }}
                className="absolute inset-0 h-full w-full object-cover opacity-55 transition duration-500 group-hover:scale-105 group-hover:opacity-45"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/25" />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="rounded bg-[#f5c518] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-neutral-950 uppercase">
                  {badge}
                </span>
                {category !== "All" && (
                  <span className="rounded border border-white/20 bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-neutral-200">
                    {category}
                  </span>
                )}
              </div>

              <div className="relative z-10 mt-8">
                <h3 className="text-xl font-extrabold leading-snug text-white">
                  {heading}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-neutral-200">
                  {desc}
                </p>

                <Link
                  to={targetUrl}
                  onClick={() => {
                    if (typeof onSelectCategory === "function") {
                      onSelectCategory(category);
                    }
                  }}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-extrabold text-neutral-950 transition hover:bg-[#f5c518]"
                >
                  <span>{ctaText}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
};

export default PromoCards;