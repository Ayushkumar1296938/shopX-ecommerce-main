import {
  ShieldCheck,
  Truck,
  Headphones,
  Projector,
  ArrowUpRight,
  Mail,
  Phone,
  MapPin,
  User,
  ChevronRight,
  ExternalLink,
} from "lucide-react";
import { Link } from "react-router-dom";

const GARVIKS_DETAILS = {
  brandName: "GARVIKS",
  contactPerson: "Rahul Gupta",
  email: "garviks@gmail.com",
  phone: "89296 83949",
  telHref: "tel:+918929683949",
  address: "Bholanath Nagar, Shahdara, Delhi",
  amazonUrl:
    "https://www.amazon.in/GARVIKS-Universal-Projector-Projection-100/dp/B0H9YZHJQX/ref=sr_1_15?dib=eyJ2IjoiMSJ9.6QHJdiDmCoqqzxYSS7HtymJtke4JXLkTqcEz7jjBQY_1bxld12oHKeaE2LOYi2DG6upT97fJXM6Nt8Mh0QhkcHv8LHzTydJiTNArmw0aegIhNtgimBZ9JBjvxUgZDFrn2d8zNe04R9jiK8WwQ8s95i1kLo-UQltwAwXTNF1Aom947BolcpDAA8U4MunQkZzl7_dfD30Be5hzixPMdSxybQa4BJccGrRuCaX4D3eCdmY.PYBIj8mVsfbFKnXPCVikB9TklYrXz0JZ18c8phsxxE0&dib_tag=se&keywords=GARVIKS&qid=1796105997&sr=8-15",
};

const footerHighlights = [
  {
    icon: ShieldCheck,
    title: "Direct Order Assistance",
    description: "Place your order inquiry directly with our team.",
  },
  {
    icon: Truck,
    title: "Reliable Dispatch",
    description: "Safe shipping of projectors & screens across India.",
  },
  {
    icon: Headphones,
    title: "Dedicated Support",
    description: "Guidance on projector models and screen sizes.",
  },
];

const productLinks = [
  { name: "All Products", path: "/shop" },
  { name: "Projectors", path: "/shop?category=Projectors" },
  { name: "Projector Screens", path: "/shop?category=Projector%20Screens" },
];

const quickLinks = [
  { name: "Home", path: "/" },
  { name: "Contact Us", path: "/contact" },
  { name: "Admin Login", path: "/login" },
];

const Footer = () => {
  return (
    <footer className="border-t border-slate-300 bg-slate-200 text-slate-800">
      <div className="mx-auto max-w-[1300px] px-4 py-12 sm:px-6 lg:px-8">
        {/* Top Feature Strip */}
        <div className="grid gap-4 md:grid-cols-3">
          {footerHighlights.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-4 rounded-xl border border-slate-300 bg-slate-100 p-5 shadow-2xs"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-600/15 text-blue-700">
                  <Icon size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs leading-5 text-slate-700">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Main Footer Grid */}
        <div className="mt-12 grid grid-cols-1 gap-10 border-b border-slate-300 pb-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Amazon Listing */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-700 text-white">
                <Projector size={20} />
              </div>
              <span className="text-xl font-black tracking-tight text-slate-900">
                {GARVIKS_DETAILS.brandName}
              </span>
            </Link>

            <p className="mt-4 text-xs leading-6 text-slate-700">
              Dedicated to quality projectors and projection screens in multiple
              sizes for home, office, and educational setups.
            </p>

            <a
              href={GARVIKS_DETAILS.amazonUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-blue-700 transition hover:bg-white"
            >
              <span>View on Amazon</span>
              <ExternalLink size={13} />
            </a>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-4 text-sm font-bold tracking-wide text-slate-900">
              Products
            </h3>
            <ul className="space-y-2.5">
              {productLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="group inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 transition hover:text-blue-700"
                  >
                    <ChevronRight
                      size={13}
                      className="text-blue-700 transition group-hover:translate-x-0.5"
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-4 text-sm font-bold tracking-wide text-slate-900">
              Quick Links
            </h3>
            <ul className="space-y-2.5">
              {quickLinks.map((item) => (
                <li key={item.name}>
                  <Link
                    to={item.path}
                    className="group inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 transition hover:text-blue-700"
                  >
                    <ChevronRight
                      size={13}
                      className="text-blue-700 transition group-hover:translate-x-0.5"
                    />
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Business Contact Information */}
          <div className="rounded-xl border border-slate-300 bg-slate-100 p-5">
            <h3 className="mb-4 text-sm font-bold tracking-wide text-slate-900">
              Contact Information
            </h3>

            <div className="space-y-3 text-xs text-slate-800">
              <div className="flex items-start gap-2.5">
                <User size={15} className="mt-0.5 shrink-0 text-blue-700" />
                <div>
                  <span className="font-semibold text-slate-900">
                    Contact Person:{" "}
                  </span>
                  <span>{GARVIKS_DETAILS.contactPerson}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail size={15} className="mt-0.5 shrink-0 text-blue-700" />
                <a
                  href={`mailto:${GARVIKS_DETAILS.email}`}
                  className="text-slate-800 transition hover:text-blue-700"
                >
                  {GARVIKS_DETAILS.email}
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone size={15} className="mt-0.5 shrink-0 text-blue-700" />
                <a
                  href={GARVIKS_DETAILS.telHref}
                  className="font-semibold text-slate-900 transition hover:text-blue-700"
                >
                  {GARVIKS_DETAILS.phone}
                </a>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin size={15} className="mt-0.5 shrink-0 text-blue-700" />
                <span className="leading-5 text-slate-700">
                  {GARVIKS_DETAILS.address}
                </span>
              </div>
            </div>

            <Link
              to="/contact"
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-800"
            >
              <span>Get In Touch</span>
              <ArrowUpRight size={14} />
            </Link>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="flex flex-col items-center justify-between gap-4 pt-6 text-center text-xs text-slate-600 sm:flex-row sm:text-left">
          <p>
            © {new Date().getFullYear()} {GARVIKS_DETAILS.brandName}. All rights
            reserved.
          </p>
          <p>
            {GARVIKS_DETAILS.contactPerson} • {GARVIKS_DETAILS.address}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
