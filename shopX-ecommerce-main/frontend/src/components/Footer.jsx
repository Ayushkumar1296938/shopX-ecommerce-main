import {
  Gift,
  ShieldCheck,
  Headphones,
  Projector,
  ArrowUpRight,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
  ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const footerData = [
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    description: "Safe and protected checkout for every purchase.",
  },
  {
    icon: Gift,
    title: "Reliable Delivery",
    description: "Fast and secure delivery across India.",
  },
  {
    icon: Headphones,
    title: "Expert Assistance",
    description: "Professional guidance for your AV solutions.",
  },
];

const productLinks = [
  { name: "All Products", path: "/shop" },
  { name: "4K Projectors", path: "/shop?category=4K%20Projectors" },
  { name: "Projectors", path: "/shop?category=Projectors" },
  { name: "AV Receivers", path: "/shop?category=AV%20Receivers" },
  { name: "Soundbars", path: "/shop?category=Soundbars" },
  { name: "Wishlist", path: "/wishlist" },
];

const supportLinks = [
  { name: "About Us", path: "/about" },
  { name: "Contact Us", path: "/contact" },
  { name: "FAQs", path: "/faq" },
  { name: "Shipping Policy", path: "/shipping-policy" },
  { name: "Returns & Refunds", path: "/returns" },
  { name: "Privacy Policy", path: "/privacy-policy" },
  { name: "Terms & Conditions", path: "/terms" },
];

const socialLinks = [
  { name: "Instagram", icon: Instagram, href: "https://instagram.com" },
  { name: "Facebook", icon: Facebook, href: "https://facebook.com" },
  { name: "YouTube", icon: Youtube, href: "https://youtube.com" },
  { name: "LinkedIn", icon: Linkedin, href: "https://linkedin.com" },
];

const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-[#101114] text-white">
      {/* Decorative Background */}
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-orange-500/10 blur-[120px]" />

      <div className="relative mx-auto max-w-[1300px] px-4 py-14 sm:px-6 lg:px-8">
        {/* Features */}
        <div className="grid gap-5 md:grid-cols-3">
          {footerData.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-white/[0.07] bg-white/[0.035] p-7 transition duration-300 hover:-translate-y-1 hover:border-orange-500/30 hover:bg-white/[0.06]"
              >
                <div className="flex items-center gap-5">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-400 transition group-hover:bg-orange-500 group-hover:text-white">
                    <Icon size={25} />
                  </div>

                  <div>
                    <h3 className="text-lg font-bold tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-400">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Footer */}
        <div className="mt-16 grid grid-cols-1 gap-12 border-b border-white/10 pb-14 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Information */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white">
                <Projector size={24} />
              </div>

              <span className="text-2xl font-black tracking-tight">
                CINE<span className="text-orange-500">VISION</span>
              </span>
            </Link>

            <p className="mt-6 max-w-xs text-sm leading-7 text-slate-400">
              Redefining the way you experience entertainment. Discover
              premium projectors, AV receivers, soundbars and audiovisual
              solutions for every space.
            </p>

            <div className="mt-7 flex gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.name}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-400 transition hover:border-orange-500 hover:bg-orange-500 hover:text-white"
                  >
                    <Icon size={17} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Products */}
          <div>
            <h3 className="mb-7 text-base font-bold tracking-wide">
              Explore Products
            </h3>

            <ul className="space-y-4">
              {productLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="group flex items-center gap-2 text-sm text-slate-400 transition hover:text-orange-400"
                  >
                    <ChevronRight
                      size={14}
                      className="text-orange-500 opacity-0 transition group-hover:opacity-100"
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="mb-7 text-base font-bold tracking-wide">
              Customer Support
            </h3>

            <ul className="space-y-4">
              {supportLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="group flex items-center gap-2 text-sm text-slate-400 transition hover:text-orange-400"
                  >
                    <ChevronRight
                      size={14}
                      className="text-orange-500 opacity-0 transition group-hover:opacity-100"
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-7 text-base font-bold tracking-wide">
              Get In Touch
            </h3>

            <p className="mb-6 text-sm leading-6 text-slate-400">
              Need help choosing the right projector or home theater setup? Our
              team is here to help.
            </p>

            <div className="space-y-5">
              <div className="flex items-start gap-3">
                <Mail size={19} className="mt-0.5 shrink-0 text-orange-500" />
                <div>
                  <p className="text-xs text-slate-500">Email Us</p>
                  <a
                    href="mailto:support@cinevision.com"
                    className="mt-1 block text-sm text-slate-300 transition hover:text-orange-400"
                  >
                    ayush@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone size={19} className="mt-0.5 shrink-0 text-orange-500" />
                <div>
                  <p className="text-xs text-slate-500">Call Us</p>
                  <a
                    href="tel:+910000000000"
                    className="mt-1 block text-sm text-slate-300 transition hover:text-orange-400"
                  >
                    +91 9693899960
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={19} className="mt-0.5 shrink-0 text-orange-500" />
                <div>
                  <p className="text-xs text-slate-500">Our Location</p>
                  <p className="mt-1 text-sm text-slate-300">India</p>
                </div>
              </div>
            </div>

            <Link
              to="/contact"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
            >
              Contact Our Team
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col items-center justify-between gap-5 pt-8 text-center md:flex-row md:text-left">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} CineVision. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
            <Link to="/privacy-policy" className="transition hover:text-white">
              Privacy
            </Link>
            <Link to="/terms" className="transition hover:text-white">
              Terms
            </Link>
            <Link to="/contact" className="transition hover:text-white">
              Support
            </Link>
          </div>

          <p className="text-xs font-medium tracking-wide text-slate-400">
            DESIGNED FOR A BETTER VIEWING EXPERIENCE.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;