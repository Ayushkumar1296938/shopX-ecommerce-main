import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please provide a product name"],
      trim: true,
    },
    title: {
      type: String,
      trim: true,
    },
    slug: {
      type: String,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      default: "Home cinema and AV equipment designed for big-screen performance.",
    },
    price: {
      type: Number,
      required: [true, "Please provide a product price"],
      min: 0,
    },
    oldPrice: {
      type: Number,
      default: 0,
    },
    image: {
      type: String,
      default: "",
    },
    fallbackImage: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      enum: [
        "4K Projectors",
        "AV Receivers",
        "Soundbars",
        "Projectors",
        "Floor Rising Screens",
        "Drop Down Screens",
        "Fixed Frame Screens",
        "Cabinets",
        "Bundles",
        "Accessories",
        "Electronics",
      ],
      default: "4K Projectors",
    },
    brand: {
      type: String,
      default: "AV Shack",
      trim: true,
    },
    variant: {
      type: String,
      default: "",
      trim: true,
    },
    badge: {
      type: String,
      default: "",
      trim: true,
    },
    savingsText: {
      type: String,
      default: "",
      trim: true,
    },
    stockStatus: {
      type: String,
      default: "In stock",
      trim: true,
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    countInStock: {
      type: Number,
      default: 0,
      min: 0,
    },
    rating: {
      type: Number,
      default: 4.8,
      min: 0,
      max: 5,
    },
    reviews: {
      type: Number,
      default: 0,
    },
    numReviews: {
      type: Number,
      default: 0,
    },
    specs: {
      type: Map,
      of: String,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

productSchema.pre("validate", function () {
  if (!this.title && this.name) {
    this.title = this.name;
  }
  if (!this.slug && this.name) {
    this.slug = String(this.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }
  if (typeof this.countInStock === "number") {
    this.inStock = this.countInStock > 0;
  }
  if (typeof this.reviews === "number" && !this.numReviews) {
    this.numReviews = this.reviews;
  }
});

productSchema.index({ category: 1 });
productSchema.index({ name: "text", description: "text", brand: "text", category: "text" });

const Product = mongoose.model("Product", productSchema);

export default Product;
