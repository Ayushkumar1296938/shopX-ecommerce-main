import { Link } from "react-router-dom";

const TopBar = () => {
  return (
    <div className="border-b border-white/10 bg-[#0d0d0d] text-neutral-300">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11px] tracking-wider sm:px-6 lg:px-8">
        <p className="font-medium text-neutral-300">
          Authorized Home Cinema Store •{" "}
          <span className="font-semibold text-amber-400">
            Free Insured Delivery Across India
          </span>
        </p>

        <div className="flex flex-wrap items-center gap-4 text-neutral-400">
          <Link to="/orders" className="transition hover:text-white">
            Track Order
          </Link>
          <span className="text-neutral-700">|</span>
          <Link to="/contact" className="transition hover:text-white">
            Help &amp; Support
          </Link>
          <span className="rounded border border-neutral-700 bg-neutral-900 px-2.5 py-0.5 text-[10px] font-semibold tracking-widest text-neutral-200 uppercase">
            INR | INDIA
          </span>
        </div>
      </div>
    </div>
  );
};

export default TopBar;