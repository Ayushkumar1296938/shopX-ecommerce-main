const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80";

const PROJECTOR_FALLBACKS = {
  cpb701:
    "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80",
  w11000h:
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80",
  px701:
    "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?auto=format&fit=crop&w=800&q=80",
  px749:
    "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80",
  x1:
    "https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=800&q=80",
  px704hd:
    "https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=800&q=80",
  ls500b:
    "https://images.unsplash.com/photo-1461151304267-38535e780c79?auto=format&fit=crop&w=800&q=80",
};

export const promoHighlights = [
  {
    id: "promo-av-receivers",
    tag: "AV RECEIVERS",
    badge: "DEAL OF THE WEEK",
    title: "8K Dolby Atmos & 3D Surround",
    heading: "8K Dolby Atmos & 3D Surround",
    subtitle: "Denon receivers & 5.1 home theater packages",
    description: "Denon receivers & 5.1 home theater packages",
    cta: "Shop Audio",
    category: "AV Receivers",
    to: "/shop?category=AV%20Receivers",
    link: "/shop?category=AV%20Receivers",
    image:
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=80",
  },
  {
    id: "promo-projectors",
    tag: "4K & LASER PROJECTORS",
    badge: "BEST IN PROJECTORS",
    title: "Big-Screen Home Cinema",
    heading: "Big-Screen Home Cinema",
    subtitle: "ViewSonic, BenQ, Epson & Formovie 4K projectors",
    description: "ViewSonic, BenQ, Epson & Formovie 4K projectors",
    cta: "Shop Projectors",
    category: "4K Projectors",
    to: "/shop?category=4K%20Projectors",
    link: "/shop?category=4K%20Projectors",
    image: PROJECTOR_FALLBACKS.cpb701,
  },
  {
    id: "promo-soundbars",
    tag: "SOUNDBARS",
    badge: "SURROUND SOUND",
    title: "Wireless Cinema Sound",
    subtitle: "Multi-channel Dolby Atmos bars & subwoofers",
    description: "Multi-channel Dolby Atmos bars & subwoofers",
    cta: "Shop Soundbars",
    category: "Soundbars",
    to: "/shop?category=Soundbars",
    link: "/shop?category=Soundbars",
    image:
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80",
  },
];

export const products = [
  {
    id: "av-denon-x2800h",
    _id: "av-denon-x2800h",
    slug: "denon-avr-x2800h-7-2-channel-av-receiver",
    name: "Denon AVR-X2800H - 7.2 Channel Dolby Atmos 8K & 3D Audio Experience AV Receiver",
    brand: "Denon",
    category: "AV Receivers",
    price: 65500,
    oldPrice: 144900,
    rating: 4.9,
    reviews: 34,
    numReviews: 34,
    countInStock: 0,
    inStock: false,
    stockStatus: "Sold out",
    badge: "Sold out",
    savingsText: "Rs. 79,400.00 off",
    image:
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=800&q=80",
    fallbackImage: FALLBACK_IMAGE,
    description:
      "7.2-channel AV receiver supporting 8K video, Dolby Atmos, DTS:X, HEOS built-in multi-room streaming, and immersive 3D home theater surround sound.",
    specs: {
      channels: "7.2 Channel",
      video: "8K Ultra HD & Dolby Vision",
      audio: "Dolby Atmos & 3D Audio",
    },
  },
  {
    id: "proj-epson-tw7100",
    _id: "proj-epson-tw7100",
    slug: "epson-eh-tw7100-4k-pro-uhd-projector",
    name: "Epson EH-TW7100 4K PRO-UHD 3-LCD Projector",
    brand: "Epson",
    category: "4K Projectors",
    price: 134800,
    oldPrice: 169999,
    rating: 4.8,
    reviews: 28,
    numReviews: 28,
    countInStock: 0,
    inStock: false,
    stockStatus: "Sold out",
    badge: "Deal with GST Savings",
    savingsText: "Sold out",
    image:
      "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80",
    fallbackImage: FALLBACK_IMAGE,
    description:
      "4K PRO-UHD 3-LCD home cinema projector with high brightness, deep contrast, HDR support, and built-in stereo speakers for big-screen movie nights.",
    specs: {
      resolution: "4K PRO-UHD (3-LCD)",
      display: "Big-Screen Home Cinema",
      hdr: "HDR10 & HLG Ready",
    },
  },
  
];

export default products;
