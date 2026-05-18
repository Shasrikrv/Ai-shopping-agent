import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
  defaultHeaders: {
    "anthropic-beta": "prompt-caching-2024-07-31",
  },
});

const MODEL = "claude-haiku-4-5-20251001";

function extractText(response: Anthropic.Message): string {
  const block = response.content[0];
  return block.type === "text" ? block.text : "";
}

export async function aiFilterProducts(products: any[], query: string) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system:
      "You are a product filtering assistant. Return ONLY a valid JSON array — no explanation, no markdown, no code fences.",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            // Cache the products block — same 100 products every request
            text: `Products:\n${JSON.stringify(products.slice(0, 20))}`,
            cache_control: { type: "ephemeral" },
          },
          {
            type: "text",
            text: `User query: "${query}"\n\nReturn ONLY a JSON array of relevant products from the list above.`,
          },
        ],
      },
    ],
  });

  const text = extractText(response);
  try {
    return JSON.parse(text);
  } catch {
    console.log("Filter Parse Error:", text);
    return products.slice(0, 5);
  }
}

export async function aiRankProducts(products: any[], query: string) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1024,
    system:
      "You are a product ranking assistant. Return ONLY a valid JSON array — no explanation, no markdown, no code fences.",
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            // Cache the filtered products block
            text: `Products:\n${JSON.stringify(products)}`,
            cache_control: { type: "ephemeral" },
          },
          {
            type: "text",
            text: `User query: "${query}"\n\nReturn ONLY a JSON array of the SAME products sorted best to worst for this query.`,
          },
        ],
      },
    ],
  });

  const text = extractText(response);
  try {
    return JSON.parse(text);
  } catch {
    console.log("Rank Parse Error:", text);
    return products;
  }
}

export async function aiExplainProduct(product: any, query: string) {
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 150,
    messages: [
      {
        role: "user",
        content: `User query: "${query}"\n\nProduct: ${JSON.stringify(product)}\n\nIn 1-2 short sentences, explain why this product is a good choice for the query.`,
      },
    ],
  });

  return extractText(response);
}
