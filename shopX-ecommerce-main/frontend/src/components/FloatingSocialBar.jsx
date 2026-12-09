import {
  MessageCircle,
  Mail,
  Instagram,
  Youtube,
  ExternalLink,
} from "lucide-react";

const GARVIKS_SOCIALS = [
  {
    name: "WhatsApp",
    href: "https://wa.me/918929683949?text=Hello%20GARVIKS%20Team%2C%20I%20need%20help%20with%20projectors%20%2F%20projection%20screens.",
    bgClass: "bg-emerald-600 hover:bg-emerald-700",
    icon: MessageCircle,
  },
  {
    name: "Gmail",
    href: "mailto:rohitcrk1@gmail.com?subject=GARVIKS%20Projector%20%26%20Screen%20Inquiry",
    bgClass: "bg-blue-600 hover:bg-blue-700",
    icon: Mail,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com/",
    bgClass:
      "bg-gradient-to-tr from-amber-500 via-pink-600 to-purple-600 hover:opacity-95",
    icon: Instagram,
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/",
    bgClass: "bg-red-600 hover:bg-red-700",
    icon: Youtube,
  },
  {
    name: "Amazon",
    href: "https://www.amazon.in/GARVIKS-Universal-Projector-Projection-100/dp/B0H9YZHJQX/ref=sr_1_15?dib=eyJ2IjoiMSJ9.6QHJdiDmCoqqzxYSS7HtymJtke4JXLkTqcEz7jjBQY_1bxld12oHKeaE2LOYi2DG6upT97fJXM6Nt8Mh0QhkcHv8LHzTydJiTNArmw0aegIhNtgimBZ9JBjvxUgZDFrn2d8zNe04R9jiK8WwQ8s95i1kLo-UQltwAwXTNF1Aom947BolcpDAA8U4MunQkZzl7_dfD30Be5hzixPMdSxybQa4BJccGrRuCaX4D3eCdmY.PYBIj8mVsfbFKnXPCVikB9TklYrXz0JZ18c8phsxxE0&dib_tag=se&keywords=GARVIKS&qid=1796105997&sr=8-15",
    bgClass: "bg-slate-800 hover:bg-slate-900",
    icon: ExternalLink,
  },
];

const FloatingSocialBar = () => {
  return (
    <aside
      aria-label="Quick Social & Contact Links"
      className="fixed right-3 bottom-6 z-40 flex flex-col gap-2.5 sm:right-5 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2"
    >
      {GARVIKS_SOCIALS.map((item) => {
        const IconComp = item.icon;
        const isMail = item.href.startsWith("mailto:");
        return (
          <a
            key={item.name}
            href={item.href}
            target={isMail ? undefined : "_blank"}
            rel={isMail ? undefined : "noopener noreferrer"}
            aria-label={item.name}
            title={item.name}
            className={`group relative flex h-10 w-10 items-center justify-center rounded-full text-white shadow-lg ring-2 ring-white/80 transition-transform duration-200 hover:scale-110 sm:h-11 sm:w-11 ${item.bgClass}`}
          >
            <IconComp className="h-4 w-4 sm:h-5 sm:w-5" />
            <span className="pointer-events-none absolute right-12 hidden whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 sm:block">
              {item.name}
            </span>
          </a>
        );
      })}
    </aside>
  );
};

export default FloatingSocialBar;
