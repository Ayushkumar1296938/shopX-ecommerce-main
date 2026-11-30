import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";

const HERO_BANNER_IMAGE =
  "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1800&q=85";

const getInitialSeconds = () => 1 * 86400 + 6 * 3600 + 26 * 60 + 12;

const HeroSection = ({ onShopNow, onViewCollection }) => {
  const [secondsLeft, setSecondsLeft] = useState(getInitialSeconds);

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : getInitialSeconds()));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const countdown = useMemo(() => {
    const days = Math.floor(secondsLeft / 86400);
    const hours = Math.floor((secondsLeft % 86400) / 3600);
    const minutes = Math.floor((secondsLeft % 3600) / 60);
    const seconds = secondsLeft % 60;
    const pad = (val) => String(val).padStart(2, "0");

    return [
      { label: "DAY", value: pad(days) },
      { label: "HOURS", value: pad(hours) },
      { label: "MINUTES", value: pad(minutes) },
      { label: "SECONDS", value: pad(seconds) },
    ];
  }, [secondsLeft]);

  return (
    <section className="relative min-h-[520px] w-full overflow-hidden rounded-2xl bg-neutral-950 text-white shadow-2xl sm:min-h-[580px]">
      {/* BACKGROUND CINEMA SCREEN IMAGE */}
      <img
        src={HERO_BANNER_IMAGE}
        alt="4K Laser Projector and Motorized Screen Home Theater"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
      />

      {/* DARK GRADIENT OVERLAY FOR TEXT READABILITY */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />

      {/* FOREGROUND HERO CONTENT */}
      <div className="relative z-10 mx-auto flex min-h-[520px] max-w-[1440px] flex-col justify-center px-6 py-14 sm:min-h-[580px] sm:px-12 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65 }}
          className="max-w-2xl"
        >
          <p className="text-xs font-bold tracking-[0.25em] text-amber-400 uppercase sm:text-sm">
            HOME CINEMA SALE • 27 – 30 NOVEMBER
          </p>

          <h1 className="mt-3 text-4xl leading-[1.08] font-extrabold tracking-tight text-white sm:text-6xl lg:text-[64px]">
            The Big Screen,
            <br />
            For Less.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-neutral-200 sm:text-base">
            Save up to 30% on complete home theater bundles — 4K ultra-short-throw
            laser projector, motorised ALR screen and cabinet, delivered duty
            &amp; tax paid to your door.
          </p>

          {/* LIVE COUNTDOWN TIMER */}
          <div className="mt-7">
            <p className="mb-2.5 text-xs font-medium tracking-wide text-neutral-300">
              Sale ends in
            </p>
            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
              {countdown.map((item) => (
                <div
                  key={item.label}
                  className="flex items-baseline gap-1.5 rounded-lg border border-white/15 bg-black/75 px-3.5 py-2.5 backdrop-blur-md"
                >
                  <span className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                    {item.value}
                  </span>
                  <span className="text-[10px] font-semibold tracking-wider text-neutral-400 uppercase">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onShopNow}
              className="rounded-lg bg-rose-600 px-7 py-3.5 text-sm font-bold tracking-wide text-white shadow-lg shadow-rose-600/30 transition hover:bg-rose-500"
            >
              Shop Projectors &amp; Screens →
            </button>

            <button
              type="button"
              onClick={onViewCollection}
              className="rounded-lg border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Explore Bundles
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;