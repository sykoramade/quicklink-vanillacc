"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CreateLinkForm() {
  const [url, setUrl] = useState("");
  const [customSlug, setCustomSlug] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCustomSlug, setShowCustomSlug] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!url.trim()) {
      setError("Please enter a URL");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          originalUrl: url.trim(),
          customSlug: customSlug.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Failed to create link");
        return;
      }

      setUrl("");
      setCustomSlug("");
      setShowCustomSlug(false);
      router.refresh();
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
      <h3 className="text-lg font-semibold text-slate-900 mb-4">Shorten a URL</h3>

      <form onSubmit={handleSubmit} className="space-y-3">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="https://example.com/your-long-url"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            {loading ? "Shortening..." : "Shorten"}
          </button>
        </div>

        <div>
          <button
            type="button"
            onClick={() => setShowCustomSlug(!showCustomSlug)}
            className="text-sm text-blue-600 hover:underline"
          >
            {showCustomSlug ? "− Hide custom slug" : "+ Use custom slug"}
          </button>
        </div>

        {showCustomSlug && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Custom slug (optional)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500 whitespace-nowrap">yourapp.com/</span>
              <input
                type="text"
                value={customSlug}
                onChange={(e) => setCustomSlug(e.target.value)}
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                placeholder="my-custom-slug"
                pattern="[a-zA-Z0-9-]+"
                maxLength={64}
              />
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Letters, numbers, and hyphens only
            </p>
          </div>
        )}
      </form>
    </div>
  );
}
