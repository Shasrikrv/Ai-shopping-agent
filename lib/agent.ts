import { aiFilterProducts, aiRankProducts, aiExplainProduct } from "./ai";

async function fetchProducts(query: string) {
  // dummyjson only matches single keywords, not phrases — extract meaningful words
  const stopWords = new Set([
    "best", "budget", "cheap", "affordable", "good", "top", "under", "over",
    "for", "with", "a", "an", "the", "and", "or", "in", "on", "at", "my",
  ]);
  const keywords = query
    .replace(/\$[\d,]+/g, "")       // strip prices like $1000
    .replace(/[^\w\s]/g, "")        // strip special chars
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  // Try each keyword until we find one that returns results
  let products: any[] = [];
  for (const word of keywords) {
    const res = await fetch(
      `https://dummyjson.com/products/search?q=${encodeURIComponent(word)}&limit=30`
    );
    const data = await res.json();
    if (data.total >= 3) {
      products = data.products;
      break;
    }
  }

  // Final fallback to all products if nothing matched
  if (products.length === 0) {
    const res = await fetch("https://dummyjson.com/products?limit=100");
    const data = await res.json();
    products = data.products;
  }

  return products.map((p: any) => ({
    id: p.id,
    name: p.title,
    price: p.price,
    rating: p.rating,
    category: p.category,
    image: p.thumbnail,
  }));
}

export async function shoppingAgent(query: string) {
  try {
    const products = await fetchProducts(query);

    const filtered = await aiFilterProducts(products, query);
    const ranked = await aiRankProducts(filtered, query);

    const topPick = ranked[0];
    const alternatives = ranked.slice(1, 3);

    if (!topPick) {
      return { topPick: null, alternatives: [] };
    }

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
