"use client";

import { useState } from "react";

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(rating) ? "star-filled" : "star-empty"}>★</span>
      ))}
    </span>
  );
}

function LoadingDots() {
  return (
    <div className="flex flex-col items-center gap-4 py-14">
      <div className="flex gap-2">
        <span className="dot" />
        <span className="dot" />
        <span className="dot" />
      </div>
      <p className="text-sm text-purple-300/70">Claude AI is finding the best picks for you…</p>
    </div>
  );
}

function BuyLinks({ name }: { name: string }) {
  const encoded = encodeURIComponent(name);
  return (
    <div className="flex gap-2 mt-3">
      <a
        href={`https://www.amazon.com/s?k=${encoded}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-semibold transition-all"
      >
        <span>🛒</span> Amazon
      </a>
      <a
        href={`https://www.google.com/search?q=${encoded}&tbm=shop`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/30 text-blue-400 text-xs font-semibold transition-all"
      >
        <span>🔍</span> Google Shopping
      </a>
    </div>
  );
}

const CATEGORIES = [
  { emoji: "💄", label: "Beauty",           query: "best beauty products" },
  { emoji: "📱", label: "Smartphones",      query: "best smartphone 2024" },
  { emoji: "💻", label: "Laptops",          query: "best laptop under $1000" },
  { emoji: "🎧", label: "Accessories",      query: "wireless headphones" },
  { emoji: "👟", label: "Shoes",            query: "best mens shoes" },
  { emoji: "⌚", label: "Watches",          query: "best smartwatch" },
  { emoji: "🏠", label: "Home Decor",       query: "home decoration ideas" },
  { emoji: "🌸", label: "Fragrances",       query: "best perfume fragrance" },
  { emoji: "🏋️", label: "Sports",          query: "sports accessories" },
  { emoji: "🍎", label: "Groceries",        query: "healthy groceries" },
  { emoji: "🕶️", label: "Sunglasses",      query: "stylish sunglasses" },
  { emoji: "🛋️", label: "Furniture",       query: "modern furniture" },
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (q?: string) => {
    const searchQuery = q ?? query;
    if (!searchQuery.trim()) return;
    if (q) setQuery(q);
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/shop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ topPick: null, alternatives: [] });
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center px-4 py-14 overflow-x-hidden">

      {/* Background orbs */}
      <div className="bg-orb w-[600px] h-[600px] bg-violet-700 top-[-150px] left-[-200px]" />
      <div className="bg-orb w-[500px] h-[500px] bg-indigo-600 bottom-[-100px] right-[-150px]" style={{ animationDelay: "3s" }} />
      <div className="bg-orb w-[350px] h-[350px] bg-fuchsia-600 top-[35%] left-[55%]" style={{ animationDelay: "6s" }} />

      {/* Sticky header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/5 px-6 py-3 flex items-center justify-between">
        <button
          onClick={() => { setResult(null); setQuery(""); }}
          className="flex items-center gap-2 text-white font-bold text-lg hover:text-violet-300 transition-colors"
        >
          <span>🛒</span>
          <span className="hidden sm:inline">AI Shopping</span>
        </button>
        {result && (
          <button
            onClick={() => { setResult(null); setQuery(""); }}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-colors glass px-3 py-1.5 rounded-full border border-white/10"
          >
            ← New Search
          </button>
        )}
      </header>

      <div className="relative z-10 w-full max-w-3xl flex flex-col items-center mt-10">

        {/* Badge */}
        <div className="mb-5 flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold text-purple-300 tracking-wide uppercase">
          <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
          Powered by Claude · AI Agent
        </div>

        {/* Hero */}
        <h1 className="text-5xl sm:text-6xl font-extrabold text-center leading-tight mb-3">
          <span className="bg-gradient-to-r from-fuchsia-400 via-violet-300 to-indigo-400 bg-clip-text text-transparent">
            AI Shopping
          </span>
          <br />
          <span className="text-white">Assistant</span>
        </h1>

        <p className="text-gray-400 text-center text-base mb-8 max-w-lg">
          Search for <span className="text-violet-300 font-medium">any product</span> — electronics, fashion, beauty, groceries, furniture & more.
          Claude AI finds, ranks, and explains the best picks for you.
        </p>

        {/* Search bar */}
        <div className="w-full search-glow rounded-2xl glass transition-all duration-300">
          <div className="flex items-center gap-3 p-2 pl-5">
            <svg className="w-5 h-5 text-purple-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
            </svg>
            <input
              className="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none text-base py-2"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. best skincare routine, gaming laptop, women's bags…"
            />
            <button
              onClick={() => handleSearch()}
              disabled={loading}
              className="shrink-0 bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all px-6 py-2.5 rounded-xl font-semibold text-sm text-white"
            >
              {loading ? "Searching…" : "Search"}
            </button>
          </div>
        </div>

        {/* Category grid */}
        {!result && !loading && (
          <div className="w-full mt-8">
            <p className="text-center text-xs text-gray-500 uppercase tracking-widest mb-4">Browse by category</p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.label}
                  onClick={() => handleSearch(c.query)}
                  className="flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl glass border border-white/5 hover:border-violet-500/40 hover:bg-white/5 transition-all group"
                >
                  <span className="text-2xl group-hover:scale-110 transition-transform">{c.emoji}</span>
                  <span className="text-xs text-gray-400 group-hover:text-white transition-colors">{c.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && <LoadingDots />}

        {/* Error */}
        {result && !result.topPick && (
          <div className="fade-up mt-10 w-full p-5 rounded-2xl glass border border-red-500/30 text-red-300 text-sm text-center">
            <span className="text-2xl block mb-2">⚠️</span>
            No results found. The AI service may be unavailable — please try again later.
          </div>
        )}

        {/* Results */}
        {result && result.topPick && (
          <div className="fade-up w-full mt-10 space-y-6">

            {/* Top Pick */}
            <div className="glass rounded-2xl overflow-hidden border border-violet-500/30">
              <div className="bg-gradient-to-r from-fuchsia-600/20 to-indigo-600/20 px-5 py-3 flex items-center gap-2">
                <span className="text-yellow-400 text-lg">🏆</span>
                <span className="text-violet-300 font-semibold text-sm uppercase tracking-wider">Top Pick</span>
              </div>
              <div className="flex flex-col sm:flex-row gap-5 p-5">
                <img
                  src={result.topPick.image}
                  alt={result.topPick.name}
                  className="w-full sm:w-48 h-48 object-cover rounded-xl shrink-0"
                />
                <div className="flex flex-col justify-between flex-1">
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h2 className="text-xl font-bold text-white">{result.topPick.name}</h2>
                      <span className="shrink-0 text-xs px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 capitalize">
                        {result.topPick.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mb-3">
                      <StarRating rating={result.topPick.rating} />
                      <span className="text-gray-400 text-sm">{result.topPick.rating}/5</span>
                    </div>
                    {result.topPick.explanation && (
                      <p className="text-gray-300 text-sm leading-relaxed">{result.topPick.explanation}</p>
                    )}
                  </div>
                  <div>
                    <span className="text-3xl font-bold text-white">${result.topPick.price}</span>
                    <BuyLinks name={result.topPick.name} />
                  </div>
                </div>
              </div>
            </div>

            {/* Alternatives */}
            {result.alternatives.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Alternatives</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {result.alternatives.map((p: any, i: number) => (
                    <div key={p.id} className="glass rounded-2xl overflow-hidden border border-white/5 hover:border-violet-500/30 transition-all group flex flex-col">
                      <div className="relative">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2 left-2 text-xs px-2 py-0.5 rounded-full bg-black/60 text-gray-300 font-semibold">
                          #{i + 2}
                        </span>
                        <span className="absolute top-2 right-2 text-xs px-2 py-0.5 rounded-full bg-black/60 text-gray-300 capitalize">
                          {p.category}
                        </span>
                      </div>
                      <div className="p-4 flex flex-col flex-1">
                        <p className="font-semibold text-white mb-1">{p.name}</p>
                        <div className="flex items-center gap-2 mb-2">
                          <StarRating rating={p.rating} />
                          <span className="text-xs text-gray-500">{p.rating}/5</span>
                        </div>
                        {p.explanation && (
                          <p className="text-xs text-gray-400 leading-relaxed mb-3 flex-1">{p.explanation}</p>
                        )}
                        <div>
                          <span className="text-lg font-bold text-white">${p.price}</span>
                          <BuyLinks name={p.name} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Comparison Table */}
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Comparison</h3>
              <div className="glass rounded-2xl overflow-hidden border border-white/5">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-white/5 text-gray-400 text-xs uppercase tracking-wider">
                      <th className="text-left px-5 py-3">Product</th>
                      <th className="px-4 py-3">Price</th>
                      <th className="px-4 py-3">Rating</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Buy</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[result.topPick, ...result.alternatives].map((p: any, i: number) => (
                      <tr
                        key={p.id}
                        className={`border-t border-white/5 transition-colors hover:bg-white/5 ${i === 0 ? "bg-violet-500/10" : ""}`}
                      >
                        <td className="px-5 py-3 font-medium text-white">
                          <span className="flex items-center gap-2">
                            {i === 0 && <span className="text-yellow-400">🏆</span>}
                            {p.name}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center text-gray-300">${p.price}</td>
                        <td className="px-4 py-3 text-center text-gray-300">{p.rating} ★</td>
                        <td className="px-4 py-3 text-center text-gray-400 capitalize text-xs">{p.category}</td>
                        <td className="px-4 py-3 text-center">
                          <a
                            href={`https://www.amazon.com/s?k=${encodeURIComponent(p.name)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-amber-400 hover:text-amber-300 underline underline-offset-2"
                          >
                            Amazon
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}
      </div>

      {/* Footer */}
      <p className="relative z-10 mt-16 text-xs text-gray-600 text-center">
        Built with Next.js · Claude AI (Haiku) · dummyjson.com
      </p>

    </div>
  );
}
