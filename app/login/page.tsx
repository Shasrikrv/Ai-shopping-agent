"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(false);

    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push("/");
      router.refresh();
    } else {
      setError(true);
    }
    setLoading(false);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden">
      <div className="bg-orb w-[500px] h-[500px] bg-violet-700 top-[-100px] left-[-150px]" />
      <div className="bg-orb w-[400px] h-[400px] bg-indigo-600 bottom-[-80px] right-[-100px]" style={{ animationDelay: "3s" }} />

      <div className="relative z-10 w-full max-w-sm">
        <div className="glass rounded-2xl p-8 border border-white/10">
          <div className="flex flex-col items-center mb-8">
            <span className="text-4xl mb-3">🛒</span>
            <h1 className="text-2xl font-bold text-white">AI Shopping Assistant</h1>
            <p className="text-gray-400 text-sm mt-1">Enter password to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="search-glow rounded-xl glass">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full bg-transparent text-white placeholder-gray-500 focus:outline-none px-4 py-3 text-sm rounded-xl"
                autoFocus
              />
            </div>

            {error && (
              <p className="text-red-400 text-xs text-center">Incorrect password. Try again.</p>
            )}

            <button
              type="submit"
              disabled={loading || !password}
              className="w-full bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all py-3 rounded-xl font-semibold text-sm text-white"
            >
              {loading ? "Checking…" : "Enter"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
