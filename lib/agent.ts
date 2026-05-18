import { aiFilterProducts, aiRankProducts, aiExplainProduct } from "./ai";

// Maps query keywords → dummyjson category slugs
// This is far more reliable than dummyjson's text search which matches descriptions
const CATEGORY_MAP: { keywords: string[]; category: string }[] = [
  { keywords: ["sunglass", "sunglasses", "shades"],                              category: "sunglasses" },
  { keywords: ["laptop", "notebook", "macbook", "computer", "gaming laptop"],   category: "laptops" },
  { keywords: ["headphone", "earphone", "earbud", "airpod", "speaker", "audio", "wireless headphone"], category: "mobile-accessories" },
  { keywords: ["phone", "smartphone", "iphone", "android", "mobile"],           category: "smartphones" },
  { keywords: ["tablet", "ipad"],                                                category: "tablets" },
  { keywords: ["watch", "smartwatch", "wristwatch"],                             category: "mens-watches" },
  { keywords: ["women watch", "womens watch", "ladies watch"],                   category: "womens-watches" },
  { keywords: ["beauty", "makeup", "cosmetic", "foundation", "lipstick", "mascara"], category: "beauty" },
  { keywords: ["skincare", "skin care", "moisturizer", "serum", "face wash"],   category: "skin-care" },
  { keywords: ["perfume", "fragrance", "cologne", "scent"],                     category: "fragrances" },
  { keywords: ["furniture", "sofa", "couch", "table", "chair", "desk", "bed"], category: "furniture" },
  { keywords: ["grocery", "groceries", "food", "snack", "drink"],              category: "groceries" },
  { keywords: ["home decor", "home decoration", "decoration", "decor"],         category: "home-decoration" },
  { keywords: ["kitchen", "cookware", "utensil", "appliance"],                  category: "kitchen-accessories" },
  { keywords: ["shirt", "mens shirt", "t-shirt", "tshirt"],                     category: "mens-shirts" },
  { keywords: ["mens shoe", "men shoe", "sneaker", "boot"],                     category: "mens-shoes" },
  { keywords: ["sport", "sports", "fitness", "gym", "exercise", "workout"],    category: "sports-accessories" },
  { keywords: ["bag", "handbag", "purse", "tote", "womens bag"],               category: "womens-bags" },
  { keywords: ["dress", "womens dress", "skirt"],                               category: "womens-dresses" },
  { keywords: ["jewellery", "jewelry", "necklace", "bracelet", "ring", "earring"], category: "womens-jewellery" },
  { keywords: ["womens shoe", "heels", "sandal", "women shoe"],                 category: "womens-shoes" },
  { keywords: ["motorcycle", "motorbike"],                                       category: "motorcycle" },
  { keywords: ["car", "vehicle", "truck", "suv"],                               category: "vehicle" },
];

function detectCategory(query: string): string | null {
  const q = query.toLowerCase();
  for (const entry of CATEGORY_MAP) {
    if (entry.keywords.some((kw) => q.includes(kw))) {
      return entry.category;
    }
  }
  return null;
}

async function fetchProducts(query: string) {
  const category = detectCategory(query);

  if (category) {
    const res = await fetch(
      `https://dummyjson.com/products/category/${category}?limit=30`
    );
    const data = await res.json();
    if (data.total > 0) {
      return data.products.map(mapProduct);
    }
  }

  // Fallback: try single keywords from the query (skip adjectives)
  const stopWords = new Set([
    "best", "budget", "cheap", "affordable", "good", "top", "under", "over",
    "for", "with", "the", "and", "stylish", "cool", "nice", "great", "premium",
    "luxury", "modern", "classic", "trendy", "new", "latest", "quality",
    "beautiful", "elegant", "comfortable", "durable", "lightweight", "wireless",
    "gaming", "pro", "mini", "max", "ultra", "super", "high", "low", "smart",
  ]);

  const keywords = query
    .replace(/\$[\d,]+/g, "")
    .replace(/[^\w\s]/g, "")
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w))
    .reverse(); // product noun tends to be last: "stylish sunglasses" → try "sunglasses" first

  for (const word of keywords) {
    const res = await fetch(
      `https://dummyjson.com/products/search?q=${encodeURIComponent(word)}&limit=30`
    );
    const data = await res.json();
    if (data.total >= 3) return data.products.map(mapProduct);
  }

  // Final fallback
  const res = await fetch("https://dummyjson.com/products?limit=100");
  const data = await res.json();
  return data.products.map(mapProduct);
}

function mapProduct(p: any) {
  return {
    id: p.id,
    name: p.title,
    price: p.price,
    rating: p.rating,
    category: p.category,
    image: p.thumbnail,
  };
}

export async function shoppingAgent(query: string) {
  try {
    const products = await fetchProducts(query);

    const filtered = await aiFilterProducts(products, query);
    const ranked = await aiRankProducts(filtered, query);

    const topPick = ranked[0];
    const alternatives = ranked.slice(1, 3);

    if (!topPick) return { topPick: null, alternatives: [] };

    const explanation = await aiExplainProduct(topPick, query);
    const altWithExplanation = await Promise.all(
      alternatives.map(async (p: any) => ({
        ...p,
        explanation: await aiExplainProduct(p, query),
      }))
    );

    return {
      topPick: { ...topPick, explanation },
      alternatives: altWithExplanation,
    };
  } catch (error) {
    console.error("Shopping Agent Error:", error);
    return { topPick: null, alternatives: [] };
  }
}
