import mongoose from "mongoose";
import { performance } from "node:perf_hooks";
import Product from "../models/Product.js";

const DEFAULT_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80";

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeSpecs = (rawSpecs) => {
  if (!rawSpecs || typeof rawSpecs !== "object") return {};
  const entries =
    rawSpecs instanceof Map ? Array.from(rawSpecs.entries()) : Object.entries(rawSpecs);
  const cleaned = {};
  for (const [key, val] of entries) {
    if (String(key).trim() && val !== undefined && val !== null && String(val).trim() !== "") {
      cleaned[String(key).trim()] = String(val).trim();
    }
  }
  return cleaned;
};

const handleControllerError = (res, context, err) => {
  console.error(`[${context}] error:`, err);

  if (err?.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      message: messages[0] || "Product validation failed",
      errors: messages,
    });
  }

  if (err?.code === 11000) {
    return res.status(409).json({
      message: "A product with this name or slug already exists",
    });
  }

  return res.status(500).json({
    message: err?.message || "Internal server error",
  });
};

const getProducts = async (req, res) => {
  try {
    const { search, category } = req.query;
    const filter = {};
    const startedAt = performance.now();

    if (search?.trim()) {
      const searchTerm = escapeRegex(search.trim());
      filter.$or = [
        { name: { $regex: searchTerm, $options: "i" } },
        { title: { $regex: searchTerm, $options: "i" } },
        { description: { $regex: searchTerm, $options: "i" } },
        { brand: { $regex: searchTerm, $options: "i" } },
        { category: { $regex: searchTerm, $options: "i" } },
      ];
    }

    if (category?.trim() && category !== "All") {
      filter.category = {
        $regex: `^${escapeRegex(category.trim())}$`,
        $options: "i",
      };
    }

    const products = await Product.find(filter)
      .select(
        "name title slug description price oldPrice image fallbackImage category brand variant badge savingsText stockStatus inStock countInStock rating reviews numReviews specs createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    const dbDuration = performance.now() - startedAt;

    res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    res.set("Server-Timing", `db;dur=${dbDuration.toFixed(1)}`);
    return res.json(products);
  } catch (err) {
    return handleControllerError(res, "getProducts", err);
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    let product = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      product = await Product.findById(id).lean();
    } else {
      product = await Product.findOne({ slug: id }).lean();
    }

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    return res.json(product);
  } catch (err) {
    return handleControllerError(res, "getProductById", err);
  }
};

const createProduct = async (req, res) => {
  try {
    const {
      name,
      title,
      price,
      oldPrice,
      category,
      description,
      image,
      fallbackImage,
      brand,
      variant,
      badge,
      savingsText,
      stockStatus,
      countInStock,
      rating,
      reviews,
      numReviews,
      specs,
    } = req.body || {};

    if (!name || !String(name).trim() || price === undefined || price === null || price === "") {
      return res.status(400).json({ message: "Product name and price are required" });
    }

    const numericPrice = Number(price);
    const numericOldPrice =
      oldPrice !== undefined && oldPrice !== "" ? Number(oldPrice) : 0;
    const numericStock =
      countInStock !== undefined && countInStock !== "" ? Number(countInStock) : 0;

    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      return res.status(400).json({ message: "Invalid product price" });
    }

    const computedSavings =
      savingsText?.trim() ||
      (numericOldPrice > numericPrice
        ? `Rs. ${(numericOldPrice - numericPrice).toLocaleString("en-IN")}.00 off`
        : "");

    const product = new Product({
      name: String(name).trim(),
      title: title?.trim() || String(name).trim(),
      price: numericPrice,
      oldPrice: Number.isNaN(numericOldPrice) ? 0 : numericOldPrice,
      category: category?.trim() || "4K Projectors",
      description: description?.trim() || "",
      image: image?.trim() || DEFAULT_FALLBACK_IMAGE,
      fallbackImage: fallbackImage?.trim() || DEFAULT_FALLBACK_IMAGE,
      brand: brand?.trim() || "AV Shack",
      variant: variant?.trim() || "",
      badge: badge?.trim() || "",
      savingsText: computedSavings,
      stockStatus:
        stockStatus?.trim() || (numericStock > 0 ? "In stock" : "Sold out"),
      inStock: numericStock > 0,
      countInStock: Number.isNaN(numericStock) ? 0 : numericStock,
      rating: rating !== undefined && rating !== "" ? Number(rating) : 4.8,
      reviews: reviews !== undefined && reviews !== "" ? Number(reviews) : 0,
      numReviews:
        numReviews !== undefined && numReviews !== ""
          ? Number(numReviews)
          : reviews !== undefined && reviews !== ""
            ? Number(reviews)
            : 0,
      specs: normalizeSpecs(specs),
    });

    const createdProduct = await product.save();
    return res.status(201).json(createdProduct);
  } catch (err) {
    return handleControllerError(res, "createProduct", err);
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const {
      name,
      title,
      price,
      oldPrice,
      category,
      description,
      image,
      fallbackImage,
      brand,
      variant,
      badge,
      savingsText,
      stockStatus,
      countInStock,
      rating,
      reviews,
      numReviews,
      specs,
    } = req.body || {};

    if (name !== undefined) product.name = String(name).trim();
    if (title !== undefined) product.title = String(title).trim();
    if (price !== undefined) product.price = Number(price);
    if (oldPrice !== undefined) product.oldPrice = Number(oldPrice);
    if (category !== undefined) product.category = String(category).trim();
    if (description !== undefined) product.description = String(description).trim();
    if (image !== undefined) product.image = String(image).trim();
    if (fallbackImage !== undefined) {
      product.fallbackImage = String(fallbackImage).trim();
    }
    if (brand !== undefined) product.brand = String(brand).trim();
    if (variant !== undefined) product.variant = String(variant).trim();
    if (badge !== undefined) product.badge = String(badge).trim();
    if (savingsText !== undefined) product.savingsText = String(savingsText).trim();
    if (stockStatus !== undefined) product.stockStatus = String(stockStatus).trim();
    if (countInStock !== undefined) {
      product.countInStock = Number(countInStock);
      product.inStock = Number(countInStock) > 0;
    }
    if (rating !== undefined) product.rating = Number(rating);
    if (reviews !== undefined) product.reviews = Number(reviews);
    if (numReviews !== undefined) product.numReviews = Number(numReviews);
    if (specs !== undefined) product.specs = normalizeSpecs(specs);

    const updatedProduct = await product.save();
    return res.json(updatedProduct);
  } catch (err) {
    return handleControllerError(res, "updateProduct", err);
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.deleteOne();
    return res.json({ message: "Product removed" });
  } catch (err) {
    return handleControllerError(res, "deleteProduct", err);
  }
};

export {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};